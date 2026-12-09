import { useEffect, useState } from "react";
import { Printer, X } from "lucide-react";
import type { StatusPesanan, Transaction } from "../types/transaction";
import { formatRupiah, formatTanggalWaktu } from "../utils/format";
import { FOTO_WAJIB, LANGKAH_BERIKUTNYA, bisaDibatalkan, warnaStatusPesanan } from "../utils/order";
import { kompresFoto } from "../utils/foto";
import { OrderTracker } from "./OrderTracker";
import { Receipt } from "./Receipt";

interface OrderDetailModalProps {
  transaction: Transaction;
  onClose: () => void;
  /** Jika diisi, panel admin untuk mengubah status muncul */
  onUpdate?: (id: string, status: StatusPesanan, note: string, foto?: string) => void;
  /** Admin menambah info untuk pelanggan tanpa mengubah status */
  onAddInfo?: (id: string, note: string) => void;
}

export function OrderDetailModal({ transaction, onClose, onUpdate, onAddInfo }: OrderDetailModalProps) {
  const [tab, setTab] = useState<"status" | "struk">("status");
  const [note, setNote] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [errorFoto, setErrorFoto] = useState("");
  const langkah = LANGKAH_BERIKUTNYA[transaction.orderStatus];
  const bolehBatal = bisaDibatalkan(transaction.orderStatus);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const wajibFoto = !!langkah && FOTO_WAJIB.includes(langkah.next);
  const labelFoto =
    langkah?.next === "Dikirim"
      ? "Foto bukti barang sudah diserahkan ke kurir"
      : "Foto bukti barang sudah diterima (dari kurir)";

  const pilihFoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setFoto(await kompresFoto(file));
      setErrorFoto("");
    } catch (error) {
      setErrorFoto(error instanceof Error ? error.message : "Foto gagal diproses.");
    }
  };

  const ubah = (status: StatusPesanan) => {
    if (status !== "Dibatalkan" && FOTO_WAJIB.includes(status) && !foto) {
      setErrorFoto("Unggah foto bukti dulu sebelum melanjutkan.");
      return;
    }
    onUpdate?.(transaction.id, status, note, status === "Dibatalkan" ? undefined : (foto ?? undefined));
    setNote("");
    setFoto(null);
    setErrorFoto("");
  };

  const tabClass = (aktif: boolean) =>
    `flex-1 rounded-lg py-2 text-sm transition ${aktif ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pesanan ${transaction.id}`}
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="my-6 w-full max-w-lg rounded-2xl border border-gray-800 bg-gray-950 p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="no-print mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-sm text-blue-400">{transaction.id}</p>
            <p className="text-xs text-gray-500">{formatTanggalWaktu(transaction.date)}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs ${warnaStatusPesanan[transaction.orderStatus]}`}>
              {transaction.orderStatus}
            </span>
            <button
              onClick={onClose}
              aria-label="Tutup"
              className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="no-print mb-5 flex rounded-xl border border-gray-800 bg-gray-900 p-1">
          <button className={tabClass(tab === "status")} onClick={() => setTab("status")}>
            Status Pesanan
          </button>
          <button className={tabClass(tab === "struk")} onClick={() => setTab("struk")}>
            Struk
          </button>
        </div>

        {tab === "status" ? (
          <div className="no-print space-y-5">
            <div className="rounded-xl bg-gray-900 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-400">Pelanggan</span>
                <span className="text-white">{transaction.customerName}</span>
              </div>
              <div className="mt-2 flex justify-between gap-3">
                <span className="text-gray-400">Pembayaran</span>
                <span className="text-right text-white">{transaction.paymentDetail ?? transaction.method}</span>
              </div>
              {transaction.shippingAddress && (
                <div className="mt-2 flex justify-between gap-3">
                  <span className="text-gray-400">Alamat</span>
                  <span className="text-right text-white">{transaction.shippingAddress}</span>
                </div>
              )}
              <ul className="mt-3 space-y-1 border-t border-gray-800 pt-3">
                {transaction.items.map((item) => (
                  <li key={item.productId} className="flex justify-between gap-3 text-gray-300">
                    <span>
                      {item.name} x{item.quantity}
                    </span>
                    <span>{formatRupiah(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-gray-800 pt-3 text-white">
                <span>Total</span>
                <span className="text-blue-400">{formatRupiah(transaction.total)}</span>
              </div>
            </div>

            <OrderTracker transaction={transaction} />

            {onUpdate && (langkah || bolehBatal) && (
              <div className="space-y-3 rounded-xl border border-blue-500/30 bg-blue-950/20 p-4">
                <p className="text-sm text-white">Perbarui status pesanan</p>
                <label className="block">
                  <span className="mb-1 block text-xs text-gray-400">Info untuk pelanggan (opsional)</span>
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    rows={2}
                    placeholder={langkah?.catatan ?? "Alasan pembatalan"}
                    className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  />
                </label>
                {wajibFoto && (
                  <div>
                    <span className="mb-1 block text-xs text-gray-400">{labelFoto} *</span>
                    {foto ? (
                      <div className="flex items-start gap-3">
                        <img src={foto} alt="Pratinjau foto bukti" className="h-24 w-24 rounded-lg border border-gray-700 object-cover" />
                        <button
                          type="button"
                          onClick={() => setFoto(null)}
                          className="text-xs text-red-400 transition hover:text-red-300"
                        >
                          Hapus foto
                        </button>
                      </div>
                    ) : (
                      <input
                        type="file"
                        accept="image/*"
                        onChange={pilihFoto}
                        className="block w-full text-sm text-gray-300 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:text-white hover:file:bg-blue-700"
                      />
                    )}
                    {errorFoto && (
                      <p role="alert" className="mt-2 text-xs text-red-400">
                        {errorFoto}
                      </p>
                    )}
                  </div>
                )}
                <div className="flex flex-col gap-2 sm:flex-row">
                  {langkah && (
                    <button
                      onClick={() => ubah(langkah.next)}
                      className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm text-white transition hover:bg-blue-700"
                    >
                      {langkah.tombol}
                    </button>
                  )}
                  {onAddInfo && (
                    <button
                      disabled={!note.trim()}
                      onClick={() => {
                        onAddInfo(transaction.id, note);
                        setNote("");
                      }}
                      className="rounded-lg border border-gray-600 px-4 py-2.5 text-sm text-gray-200 transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Kirim Info Saja
                    </button>
                  )}
                  {bolehBatal && (
                    <button
                      onClick={() => ubah("Dibatalkan")}
                      className="rounded-lg border border-red-500/40 px-4 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10"
                    >
                      Batalkan Pesanan
                    </button>
                  )}
                </div>
              </div>
            )}

            <button
              onClick={() => setTab("struk")}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-700 bg-gray-900 py-2.5 text-sm text-gray-300 transition hover:bg-gray-800"
            >
              <Printer className="h-4 w-4" />
              Lihat dan Cetak Struk
            </button>
          </div>
        ) : (
          <div>
            <Receipt transaction={transaction} />
            <div className="no-print mt-4 flex gap-3">
              <button
                onClick={() => window.print()}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-white transition hover:bg-blue-700"
              >
                <Printer className="h-4 w-4" />
                Cetak Struk
              </button>
              <button
                onClick={() => setTab("status")}
                className="flex-1 rounded-lg border border-gray-700 bg-gray-900 py-3 text-gray-300 transition hover:bg-gray-800"
              >
                Kembali
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
