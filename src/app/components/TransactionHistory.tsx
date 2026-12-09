import { useMemo, useState } from "react";
import { Receipt as ReceiptIcon } from "lucide-react";
import type { StatusPesanan, Transaction } from "../types/transaction";
import { formatRupiah, formatTanggalWaktu } from "../utils/format";
import { SEMUA_STATUS_PESANAN, warnaStatusPesanan } from "../utils/order";
import { filterByRange, urutkanTerbaru, type DateRange } from "../utils/transaction";
import { DateRangeFilter } from "./DateRangeFilter";
import { OrderDetailModal } from "./OrderDetailModal";

interface TransactionHistoryProps {
  transactions: Transaction[];
  title: string;
  description?: string;
  /** Diisi untuk admin agar bisa mengubah status pesanan */
  onUpdateOrder?: (id: string, status: StatusPesanan, note: string, foto?: string) => void;
  onAddInfo?: (id: string, note: string) => void;
}

export function TransactionHistory({ transactions, title, description, onUpdateOrder, onAddInfo }: TransactionHistoryProps) {
  const [range, setRange] = useState<DateRange>({ start: "", end: "" });
  const [statusFilter, setStatusFilter] = useState<"Semua" | StatusPesanan>("Semua");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rows = useMemo(
    () =>
      urutkanTerbaru(filterByRange(transactions, range)).filter(
        (t) => statusFilter === "Semua" || t.orderStatus === statusFilter,
      ),
    [transactions, range, statusFilter],
  );
  const totalBerhasil = rows.filter((row) => row.status === "Berhasil").reduce((sum, row) => sum + row.total, 0);
  const selected = transactions.find((t) => t.id === selectedId) ?? null;
  const admin = !!onUpdateOrder;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-white">{title}</h2>
        {description && <p className="mt-1 text-sm text-gray-400">{description}</p>}
      </div>

      <DateRangeFilter value={range} onChange={setRange} />

      <div className="no-print flex flex-wrap gap-2">
        {(["Semua", ...SEMUA_STATUS_PESANAN] as Array<"Semua" | StatusPesanan>).map((item) => (
          <button
            key={item}
            onClick={() => setStatusFilter(item)}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              statusFilter === item
                ? "border-blue-500 bg-blue-500/10 text-white"
                : "border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 px-4 py-3 text-sm">
          <span className="text-gray-400">{rows.length} pesanan ditemukan</span>
          <span className="text-gray-400">
            Total pembayaran berhasil: <span className="text-blue-400">{formatRupiah(totalBerhasil)}</span>
          </span>
        </div>

        {rows.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <ReceiptIcon className="mx-auto mb-3 h-12 w-12 text-gray-700" />
            <p className="text-gray-400">Tidak ada pesanan yang cocok dengan filter ini.</p>
            <p className="mt-1 text-sm text-gray-500">Ubah tanggal atau status, atau klik Reset.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead className="bg-gray-950 text-left text-xs text-gray-500">
                <tr>
                  <th className="p-3 font-normal">No. Transaksi</th>
                  <th className="p-3 font-normal">Tanggal</th>
                  <th className="p-3 font-normal">Pelanggan</th>
                  <th className="p-3 font-normal">Metode</th>
                  <th className="p-3 font-normal">Total</th>
                  <th className="p-3 font-normal">Status Pesanan</th>
                  <th className="p-3 text-right font-normal">{admin ? "Aksi" : "Detail"}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    tabIndex={0}
                    onClick={() => setSelectedId(row.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedId(row.id);
                      }
                    }}
                    className="cursor-pointer border-t border-gray-800 transition hover:bg-gray-800/40 focus:bg-gray-800/40 focus:outline-none"
                    title="Klik untuk melihat alur pesanan dan struk"
                  >
                    <td className="p-3 font-mono text-sm text-blue-400">{row.id}</td>
                    <td className="p-3 text-sm text-gray-400">{formatTanggalWaktu(row.date)}</td>
                    <td className="p-3 text-sm text-gray-300">{row.customerName}</td>
                    <td className="p-3 text-sm text-gray-300">{row.method}</td>
                    <td className="p-3 text-sm text-white">{formatRupiah(row.total)}</td>
                    <td className="p-3">
                      <span className={`rounded px-2 py-1 text-xs ${warnaStatusPesanan[row.orderStatus]}`}>
                        {row.orderStatus}
                      </span>
                    </td>
                    <td className="p-3 text-right text-sm text-blue-400">{admin ? "Kelola" : "Lacak"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <OrderDetailModal
          transaction={selected}
          onClose={() => setSelectedId(null)}
          onUpdate={onUpdateOrder}
          onAddInfo={onAddInfo}
        />
      )}
    </section>
  );
}
