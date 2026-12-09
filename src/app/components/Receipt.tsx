import { useEffect } from "react";
import { Printer, X } from "lucide-react";
import type { Transaction } from "../types/transaction";
import { formatRupiah, formatTanggalIndonesia, formatJam } from "../utils/format";

export function Receipt({ transaction }: { transaction: Transaction }) {
  return (
    <article className="print-area mx-auto w-full max-w-[340px] bg-white p-6 font-mono text-[12px] leading-relaxed text-black">
      <header className="border-b border-dashed border-black pb-4 text-center">
        <h2 className="text-lg font-bold tracking-wide">NUSA DIGITAL</h2>
        <p>Aksesori Komputer dan Gadget</p>
        <p className="mt-1 font-bold">STRUK PEMBAYARAN</p>
      </header>

      <dl className="space-y-1 border-b border-dashed border-black py-4">
        <div className="flex justify-between gap-3">
          <dt>No. Transaksi</dt>
          <dd className="text-right">{transaction.id}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Tanggal</dt>
          <dd className="text-right">{formatTanggalIndonesia(transaction.date)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Jam</dt>
          <dd className="text-right">{formatJam(transaction.date)} WIB</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Pelanggan</dt>
          <dd className="text-right">{transaction.customerName}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Diproses oleh</dt>
          <dd className="text-right">{transaction.handledBy || "Menunggu konfirmasi"}</dd>
        </div>
      </dl>

      <div className="space-y-3 border-b border-dashed border-black py-4">
        {transaction.items.map((item) => (
          <div key={item.productId}>
            <p className="font-bold">{item.name}</p>
            <div className="flex justify-between gap-3">
              <span>
                {item.quantity} x {formatRupiah(item.price)}
              </span>
              <span>{formatRupiah(item.price * item.quantity)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-1 border-b border-dashed border-black py-4">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatRupiah(transaction.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>PPN 10%</span>
          <span>{formatRupiah(transaction.tax)}</span>
        </div>
        {transaction.shipping > 0 && (
          <div className="flex justify-between">
            <span>Ongkos kirim</span>
            <span>{formatRupiah(transaction.shipping)}</span>
          </div>
        )}
        <div className="flex justify-between pt-1 text-sm font-bold">
          <span>TOTAL</span>
          <span>{formatRupiah(transaction.total)}</span>
        </div>
      </div>

      <div className="space-y-1 border-b border-dashed border-black py-4">
        <div className="flex justify-between gap-3">
          <span>Metode bayar</span>
          <span className="text-right">{transaction.paymentDetail ?? transaction.method}</span>
        </div>
        {transaction.midtransOrderId && (
          <div className="flex justify-between gap-3">
            <span>ID Midtrans</span>
            <span className="break-all text-right">{transaction.midtransOrderId}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Pembayaran</span>
          <span className="font-bold">{transaction.status.toUpperCase()}</span>
        </div>
        <div className="flex justify-between">
          <span>Status pesanan</span>
          <span className="text-right">{transaction.orderStatus}</span>
        </div>
        {transaction.shippingAddress && (
          <p className="pt-1">Dikirim ke: {transaction.shippingAddress}</p>
        )}
      </div>

      <footer className="pt-4 text-center">
        <p className="font-bold">Terima kasih telah berbelanja!</p>
        <p>Simpan struk ini sebagai bukti pembayaran.</p>
      </footer>
    </article>
  );
}

interface ReceiptModalProps {
  transaction: Transaction;
  onClose: () => void;
  onBackHome?: () => void;
}

export function ReceiptModal({ transaction, onClose, onBackHome }: ReceiptModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Struk ${transaction.id}`}
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/80 p-4"
      onClick={onClose}
    >
      <div className="my-6 w-full max-w-sm" onClick={(event) => event.stopPropagation()}>
        <div className="no-print mb-3 flex items-center justify-between">
          <h3 className="text-white">Struk Pembayaran</h3>
          <button
            onClick={onClose}
            aria-label="Tutup struk"
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <Receipt transaction={transaction} />

        <div className="no-print mt-4 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-white transition hover:bg-blue-700"
          >
            <Printer className="h-4 w-4" />
            Cetak Struk
          </button>
          {onBackHome ? (
            <button
              onClick={onBackHome}
              className="flex-1 rounded-lg border border-gray-700 bg-gray-900 py-3 text-gray-300 transition hover:bg-gray-800"
            >
              Kembali ke Beranda
            </button>
          ) : (
            <button
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-700 bg-gray-900 py-3 text-gray-300 transition hover:bg-gray-800"
            >
              Tutup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
