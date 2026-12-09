import { CheckCircle, History, Home, Printer } from "lucide-react";
import type { Transaction } from "../types/transaction";
import { Receipt } from "./Receipt";

interface OrderSuccessProps {
  transaction: Transaction | null;
  onBackHome: () => void;
  onViewHistory: () => void;
}

export function OrderSuccess({ transaction, onBackHome, onViewHistory }: OrderSuccessProps) {
  if (!transaction) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="mb-6 text-gray-400">Belum ada pembayaran yang bisa ditampilkan.</p>
        <button onClick={onBackHome} className="rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700">
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="no-print mb-8 text-center">
        <CheckCircle className="mx-auto mb-4 h-20 w-20 text-green-500" />
        <h1 className="mb-3 text-white">Pembayaran Berhasil</h1>
        <span className="inline-block rounded-full bg-green-500/20 px-4 py-1 text-sm text-green-400">
          Status: {transaction.status}
        </span>
        <p className="mx-auto mt-4 max-w-md text-gray-300">
          Terima kasih atas pembelian Anda. Pesanan sedang menunggu konfirmasi admin. Pantau perjalanannya (dikemas, dikirim, diterima) di Riwayat Pembelian.
        </p>
      </div>

      <Receipt transaction={transaction} />

      <div className="no-print mx-auto mt-8 flex max-w-[340px] flex-col gap-3">
        <button
          onClick={() => window.print()}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-white transition hover:bg-blue-700"
        >
          <Printer className="h-4 w-4" />
          Cetak Struk
        </button>
        <button
          onClick={onBackHome}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-700 bg-gray-900 py-3 text-gray-300 transition hover:bg-gray-800"
        >
          <Home className="h-4 w-4" />
          Kembali ke Beranda
        </button>
        <button
          onClick={onViewHistory}
          className="flex items-center justify-center gap-2 rounded-lg py-3 text-sm text-blue-400 transition hover:text-blue-300"
        >
          <History className="h-4 w-4" />
          Lacak Pesanan Saya
        </button>
      </div>
    </div>
  );
}
