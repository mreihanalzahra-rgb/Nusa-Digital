import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Banknote, Building2, Check, CreditCard, Loader2, QrCode, ShoppingBag, Truck } from "lucide-react";
import type { CartItem } from "../types/product";
import type { MetodePembayaran } from "../types/transaction";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { formatRupiah, formatRupiahLangsung, toRupiah } from "../utils/format";
import {
  ambilKonfigMidtrans,
  buatOrderIdMidtrans,
  buatTokenSnap,
  cekStatusMidtrans,
  labelPembayaran,
  muatSnap,
  pembayaranLunas,
  type MidtransConfig,
} from "../utils/midtrans";
import { GRATIS_ONGKIR_MIN_RUPIAH, hitungRincian } from "../utils/transaction";

export interface PlaceOrderData {
  method: MetodePembayaran;
  address: string;
  paymentDetail?: string;
  midtransOrderId?: string;
}

interface CheckoutProps {
  cartItems: CartItem[];
  customerName: string;
  onBack: () => void;
  onPlaceOrder: (data: PlaceOrderData) => void;
}

type MetodeOnline = MetodePembayaran;

const banks = [
  { nama: "BCA", va: "8808 1234 5678 9012" },
  { nama: "Mandiri", va: "8900 1234 5678 9012" },
  { nama: "BNI", va: "9880 1234 5678 9012" },
  { nama: "BRI", va: "1260 1234 5678 9012" },
];

const opsiMetode: Array<{ id: MetodeOnline; judul: string; deskripsi: string; ikon: typeof Building2 }> = [
  { id: "Midtrans", judul: "Midtrans (QRIS, Virtual Account, E-Wallet, Kartu)", deskripsi: "Gateway pembayaran online, mode uji coba (Sandbox)", ikon: CreditCard },
  { id: "Transfer Bank", judul: "Transfer Bank", deskripsi: "Bayar lewat virtual account bank (simulasi)", ikon: Building2 },
  { id: "E-Wallet (QRIS)", judul: "E-Wallet (QRIS)", deskripsi: "Pindai kode QR dari aplikasi e-wallet (simulasi)", ikon: QrCode },
  { id: "Bayar di Tempat (COD)", judul: "Bayar di Tempat (COD)", deskripsi: "Bayar tunai saat barang tiba", ikon: Banknote },
];

const inputClass =
  "w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white";

/** Kode QR contoh (bukan QRIS sungguhan), dibuat dari angka acak yang tetap untuk total yang sama */
function QrisContoh({ seed }: { seed: number }) {
  const ukuran = 25;
  let state = Math.floor(seed) % 2147483647 || 1;
  const acak = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };

  const finder = (x: number, y: number) => {
    const inside = (ox: number, oy: number) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
    const offsets: Array<[number, number]> = [[0, 0], [ukuran - 7, 0], [0, ukuran - 7]];
    for (const [ox, oy] of offsets) {
      if (inside(ox, oy)) {
        const dx = x - ox;
        const dy = y - oy;
        const tepi = dx === 0 || dx === 6 || dy === 0 || dy === 6;
        const tengah = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
        return tepi || tengah;
      }
    }
    return null;
  };

  const sel: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < ukuran; y++) {
    for (let x = 0; x < ukuran; x++) {
      const nilai = finder(x, y);
      if (nilai === true || (nilai === null && acak() > 0.52)) sel.push({ x, y });
    }
  }

  return (
    <svg viewBox={`-1 -1 ${ukuran + 2} ${ukuran + 2}`} className="h-44 w-44 rounded-lg bg-white" role="img" aria-label="Kode QR contoh untuk simulasi">
      {sel.map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#000" />
      ))}
    </svg>
  );
}

export function Checkout({ cartItems, customerName, onBack, onPlaceOrder }: CheckoutProps) {
  const [form, setForm] = useState({ nama: customerName, telepon: "", alamat: "", kota: "", kodePos: "" });
  const [metode, setMetode] = useState<MetodeOnline>("Transfer Bank");
  const [bank, setBank] = useState(banks[0].nama);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [memproses, setMemproses] = useState(false);

  // Midtrans
  const [konfig, setKonfig] = useState<MidtransConfig | null>(null);
  const [mtFase, setMtFase] = useState<"idle" | "membuat" | "menunggu" | "memeriksa">("idle");
  const [mtOrderId, setMtOrderId] = useState("");
  const [mtToken, setMtToken] = useState("");
  const [mtPesan, setMtPesan] = useState("");
  const sudahMemilih = useRef(false);
  const selesai = useRef(false);
  const memeriksa = useRef(false);

  useEffect(() => {
    let aktif = true;
    ambilKonfigMidtrans().then((hasil) => {
      if (!aktif) return;
      setKonfig(hasil);
      if (hasil.configured && !sudahMemilih.current) setMetode("Midtrans");
    });
    return () => {
      aktif = false;
    };
  }, []);

  const rincian = hitungRincian(
    cartItems.map((item) => ({ price: item.product.price, quantity: item.quantity })),
    { kirim: true },
  );
  const bankDipilih = banks.find((item) => item.nama === bank) ?? banks[0];

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setKonfirmasi(true);
  };

  const alamatLengkap = `${form.alamat}, ${form.kota} ${form.kodePos}`;
  const totalRupiah = toRupiah(rincian.total);

  const tutupKonfirmasi = () => {
    setKonfirmasi(false);
    setMtFase("idle");
    setMtPesan("");
  };

  /** Memeriksa status ke Midtrans lewat server, lalu membuat pesanan jika sudah lunas */
  const selesaikanMidtrans = async (orderId: string) => {
    if (selesai.current || memeriksa.current) return;
    memeriksa.current = true;
    setMtFase("memeriksa");
    setMtPesan("");
    try {
      const status = await cekStatusMidtrans(orderId);
      if (!pembayaranLunas(status)) {
        setMtFase("menunggu");
        setMtPesan(
          status.transactionStatus === "pending"
            ? "Pembayaran belum diterima Midtrans. Selesaikan pembayaran, lalu klik Cek Status Pembayaran."
            : `Status pembayaran di Midtrans: ${status.transactionStatus}.`,
        );
        return;
      }
      if (Math.round(Number(status.grossAmount)) !== totalRupiah) {
        throw new Error("Nominal pembayaran di Midtrans tidak sama dengan total pesanan.");
      }
      selesai.current = true;
      onPlaceOrder({
        method: "Midtrans",
        address: alamatLengkap,
        paymentDetail: `Midtrans - ${labelPembayaran(status.paymentType)}`,
        midtransOrderId: orderId,
      });
    } catch (error) {
      setMtFase("menunggu");
      setMtPesan(error instanceof Error ? error.message : "Gagal memeriksa pembayaran.");
    } finally {
      memeriksa.current = false;
    }
  };

  const bukaSnap = (token: string, orderId: string) => {
    window.snap?.pay(token, {
      onSuccess: () => {
        void selesaikanMidtrans(orderId);
      },
      onPending: () => {
        setMtFase("menunggu");
        setMtPesan("Pembayaran belum selesai. Setelah membayar, klik Cek Status Pembayaran.");
      },
      onError: () => {
        setMtFase("menunggu");
        setMtPesan("Pembayaran gagal. Coba lagi atau pilih metode lain.");
      },
      onClose: () => {
        if (selesai.current || memeriksa.current) return;
        setMtFase("menunggu");
        setMtPesan((pesan) => pesan || "Jendela pembayaran ditutup. Pesanan belum dibuat.");
      },
    });
  };

  const mulaiMidtrans = async () => {
    if (!konfig?.configured) {
      setMtPesan("Midtrans belum dikonfigurasi di komputer ini. Isi file .env lalu jalankan ulang npm run dev, atau pilih metode lain.");
      return;
    }
    setMtFase("membuat");
    setMtPesan("");
    try {
      const orderId = buatOrderIdMidtrans();
      const baris = cartItems.map((item) => ({
        id: String(item.product.id),
        name: item.product.name,
        price: toRupiah(item.product.price),
        quantity: item.quantity,
      }));
      const subtotalRp = baris.reduce((sum, b) => sum + b.price * b.quantity, 0);
      const ongkirRp = toRupiah(rincian.shipping);
      const pajakRp = totalRupiah - subtotalRp - ongkirRp;
      if (pajakRp > 0) baris.push({ id: "PPN", name: "PPN 10%", price: pajakRp, quantity: 1 });
      if (ongkirRp > 0) baris.push({ id: "ONGKIR", name: "Ongkos kirim", price: ongkirRp, quantity: 1 });

      const hasil = await buatTokenSnap({
        orderId,
        items: baris,
        customer: { name: form.nama, phone: form.telepon },
        address: alamatLengkap,
      });
      await muatSnap(konfig);

      setMtOrderId(orderId);
      setMtToken(hasil.token);
      setMtFase("menunggu");
      bukaSnap(hasil.token, orderId);
    } catch (error) {
      setMtFase("idle");
      setMtPesan(error instanceof Error ? error.message : "Gagal memulai pembayaran Midtrans.");
    }
  };

  const bayarSekarang = () => {
    setMemproses(true);
    window.setTimeout(() => {
      onPlaceOrder({
        method: metode,
        address: `${form.alamat}, ${form.kota} ${form.kodePos}`,
      });
    }, 900);
  };

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-gray-600" />
        <p className="mb-6 text-gray-400">Keranjang kosong, tidak ada yang perlu dibayar.</p>
        <button onClick={onBack} className="rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700">
          Kembali ke Keranjang
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <button onClick={onBack} className="mb-6 flex items-center gap-2 text-gray-400 transition-colors hover:text-white">
        <ArrowLeft className="h-5 w-5" />
        Kembali ke Keranjang
      </button>

      <h1 className="mb-8 text-white">Pembayaran</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-lg border border-gray-800 bg-gray-900 p-6">
              <div className="mb-6 flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue-500" />
                <h2 className="text-white">Data Penerima</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="nama" className="mb-2 block text-sm text-gray-300">Nama lengkap *</label>
                  <input id="nama" name="nama" required value={form.nama} onChange={handleChange} className={inputClass} />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="telepon" className="mb-2 block text-sm text-gray-300">Nomor telepon *</label>
                  <input id="telepon" name="telepon" type="tel" required placeholder="0812 3456 7890" value={form.telepon} onChange={handleChange} className={inputClass} />
                </div>
                <div className="col-span-2">
                  <label htmlFor="alamat" className="mb-2 block text-sm text-gray-300">Alamat lengkap *</label>
                  <input id="alamat" name="alamat" required placeholder="Nama jalan, nomor rumah, RT/RW" value={form.alamat} onChange={handleChange} className={inputClass} />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="kota" className="mb-2 block text-sm text-gray-300">Kota *</label>
                  <input id="kota" name="kota" required value={form.kota} onChange={handleChange} className={inputClass} />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="kodePos" className="mb-2 block text-sm text-gray-300">Kode pos *</label>
                  <input id="kodePos" name="kodePos" required inputMode="numeric" pattern="[0-9]{5}" title="Kode pos terdiri dari 5 angka" value={form.kodePos} onChange={handleChange} className={inputClass} />
                </div>
              </div>
            </div>

            <fieldset className="rounded-lg border border-gray-800 bg-gray-900 p-6">
              <legend className="sr-only">Metode pembayaran</legend>
              <h2 className="mb-6 text-white">Metode Pembayaran</h2>

              <div className="space-y-3">
                {opsiMetode.map(({ id, judul, deskripsi, ikon: Ikon }) => (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition ${
                      metode === id ? "border-blue-500 bg-blue-500/10" : "border-gray-700 hover:border-gray-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="metode"
                      value={id}
                      checked={metode === id}
                      onChange={() => {
                        sudahMemilih.current = true;
                        setMetode(id);
                        setMtPesan("");
                      }}
                      className="h-4 w-4 accent-blue-600"
                    />
                    <Ikon className="h-6 w-6 text-blue-400" />
                    <span>
                      <span className="block text-white">{judul}</span>
                      <span className="block text-sm text-gray-400">{deskripsi}</span>
                    </span>
                  </label>
                ))}
              </div>

              <div className="mt-6 rounded-lg border border-gray-800 bg-gray-950 p-4">
                {metode === "Transfer Bank" && (
                  <div>
                    <p className="mb-3 text-sm text-gray-400">Pilih bank tujuan</p>
                    <div className="mb-4 flex flex-wrap gap-2">
                      {banks.map((item) => (
                        <button
                          key={item.nama}
                          type="button"
                          onClick={() => setBank(item.nama)}
                          className={`rounded-lg border px-4 py-2 text-sm transition ${
                            bank === item.nama ? "border-blue-500 bg-blue-500/10 text-white" : "border-gray-700 text-gray-300 hover:border-gray-600"
                          }`}
                        >
                          {item.nama}
                        </button>
                      ))}
                    </div>
                    <p className="text-sm text-gray-400">Nomor virtual account {bankDipilih.nama}</p>
                    <p className="mt-1 font-mono text-lg text-white">{bankDipilih.va}</p>
                    <p className="mt-2 text-xs text-gray-500">Nomor ini hanya contoh untuk simulasi, bukan rekening sungguhan.</p>
                  </div>
                )}
                {metode === "E-Wallet (QRIS)" && (
                  <div className="flex flex-col items-center gap-3 text-center">
                    <QrisContoh seed={Math.round(rincian.total * 1000)} />
                    <p className="text-sm text-gray-400">Pindai dengan GoPay, OVO, DANA, atau ShopeePay.</p>
                    <p className="text-xs text-gray-500">Kode QR ini contoh untuk simulasi dan tidak bisa dibayar.</p>
                  </div>
                )}
                {metode === "Midtrans" && (
                  <div className="text-sm text-gray-300">
                    {konfig && !konfig.configured ? (
                      <p className="text-yellow-300">
                        Midtrans belum dikonfigurasi di komputer ini. Salin file <code>.env.example</code> menjadi{" "}
                        <code>.env</code>, isi <code>MIDTRANS_SERVER_KEY</code> dan <code>MIDTRANS_CLIENT_KEY</code>, lalu
                        jalankan ulang <code>npm run dev</code>.{konfig.missing && konfig.missing.length > 0 && (
                          <> Belum terisi: <code>{konfig.missing.join(", ")}</code>.</>
                        )} Sementara itu, pilih metode lain.
                      </p>
                    ) : (
                      <>
                        <p>
                          Jendela pembayaran Midtrans akan terbuka. Pilih QRIS, Virtual Account, GoPay, ShopeePay, atau kartu kredit.
                        </p>
                        <p className="mt-2 text-xs text-gray-500">
                          {konfig?.isProduction
                            ? "Mode produksi: transaksi memakai uang sungguhan."
                            : "Mode Sandbox: hanya uji coba, tidak ada uang sungguhan."}
                        </p>
                      </>
                    )}
                  </div>
                )}
                {metode === "Bayar di Tempat (COD)" && (
                  <p className="text-sm text-gray-300">
                    Siapkan uang tunai sebesar{" "}
                    <span className="text-white">{formatRupiah(rincian.total)}</span> saat kurir tiba. Pembayaran dilakukan langsung kepada kurir.
                  </p>
                )}
              </div>
            </fieldset>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-lg border border-gray-800 bg-gray-900 p-6">
              <h2 className="mb-6 text-white">Ringkasan Pesanan</h2>

              <div className="mb-6 space-y-3">
                {cartItems.map((item) => (
                  <div key={item.product.id} className="flex gap-3">
                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-800">
                      <ImageWithFallback src={item.product.image} alt={item.product.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm text-white">{item.product.name}</div>
                      <div className="text-xs text-gray-400">Jumlah: {item.quantity}</div>
                      <div className="text-sm text-blue-500">{formatRupiah(item.product.price * item.quantity)}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mb-6 space-y-2 border-t border-gray-800 pt-4">
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal</span>
                  <span>{formatRupiah(rincian.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Ongkos kirim</span>
                  <span>{rincian.shipping === 0 ? "Gratis" : formatRupiah(rincian.shipping)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>PPN (10%)</span>
                  <span>{formatRupiah(rincian.tax)}</span>
                </div>
                {rincian.shipping > 0 && (
                  <p className="text-xs text-gray-500">
                    Gratis ongkir untuk belanja di atas {formatRupiahLangsung(GRATIS_ONGKIR_MIN_RUPIAH)}.
                  </p>
                )}
                <div className="flex justify-between border-t border-gray-800 pt-2 text-white">
                  <span>Total</span>
                  <span className="text-blue-500">{formatRupiah(rincian.total)}</span>
                </div>
              </div>

              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-white transition-colors hover:bg-blue-700">
                <Check className="h-5 w-5" />
                Bayar Sekarang
              </button>
            </div>
          </div>
        </div>
      </form>

      {konfirmasi && (
        <div role="dialog" aria-modal="true" aria-label="Konfirmasi pembayaran" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-blue-500/20 bg-gray-950 p-6 shadow-2xl">
            <h3 className="mb-2 text-xl text-white">Konfirmasi Pembayaran</h3>
            <p className="mb-5 text-sm text-gray-400">Periksa kembali sebelum membayar.</p>

            <dl className="mb-6 space-y-3 rounded-lg bg-gray-900 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-gray-400">Metode</dt>
                <dd className="text-right text-white">{metode === "Transfer Bank" ? `Transfer Bank ${bank}` : metode === "Midtrans" ? "Midtrans (Snap)" : metode}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-gray-400">Dikirim ke</dt>
                <dd className="text-right text-white">{form.alamat}, {form.kota}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-gray-800 pt-3 text-base">
                <dt className="text-gray-300">Total bayar</dt>
                <dd className="text-blue-400">{formatRupiah(rincian.total)}</dd>
              </div>
            </dl>

            {metode === "Midtrans" && mtFase !== "idle" ? (
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-lg bg-blue-500/10 p-4 text-sm text-blue-200">
                  {(mtFase === "membuat" || mtFase === "memeriksa") && (
                    <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />
                  )}
                  <span>
                    {mtFase === "membuat"
                      ? "Menyiapkan pembayaran Midtrans..."
                      : mtFase === "memeriksa"
                        ? "Memeriksa status pembayaran ke Midtrans..."
                        : "Selesaikan pembayaran di jendela Midtrans. Pesanan dibuat setelah pembayaran terkonfirmasi."}
                  </span>
                </div>
                {mtPesan && (
                  <p role="alert" className="rounded-lg bg-yellow-500/10 p-3 text-sm text-yellow-300">
                    {mtPesan}
                  </p>
                )}
                {mtFase === "menunggu" && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => void selesaikanMidtrans(mtOrderId)}
                      className="flex-1 rounded-lg bg-blue-600 py-3 text-white transition hover:bg-blue-700"
                    >
                      Cek Status Pembayaran
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMtPesan("");
                        bukaSnap(mtToken, mtOrderId);
                      }}
                      className="flex-1 rounded-lg border border-gray-700 bg-gray-900 py-3 text-gray-300 transition hover:bg-gray-800"
                    >
                      Buka Jendela Pembayaran
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={tutupKonfirmasi}
                  disabled={mtFase === "memeriksa"}
                  className="w-full py-2 text-sm text-gray-400 transition hover:text-white disabled:opacity-50"
                >
                  Batalkan dan kembali
                </button>
              </div>
            ) : (
              <>
                {mtPesan && (
                  <p role="alert" className="mb-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                    {mtPesan}
                  </p>
                )}
                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={memproses}
                    onClick={tutupKonfirmasi}
                    className="flex-1 rounded-lg border border-gray-700 bg-gray-900 py-3 text-gray-300 transition hover:bg-gray-800 disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={memproses}
                    onClick={metode === "Midtrans" ? mulaiMidtrans : bayarSekarang}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-white transition hover:bg-blue-700 disabled:opacity-70"
                  >
                    {memproses ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      "Ya, Bayar"
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
