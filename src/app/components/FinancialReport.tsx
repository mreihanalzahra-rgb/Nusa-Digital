import { useMemo, useState } from "react";
import { FileSpreadsheet, Printer, Receipt, ShoppingBag, TrendingUp, Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Transaction } from "../types/transaction";
import {
  formatRupiah,
  formatRupiahLangsung,
  formatRupiahRingkas,
  formatTanggalIndonesia,
  toDateKey,
  toRupiah,
} from "../utils/format";
import { filterByRange, jumlahProduk, urutkanTerbaru, type DateRange } from "../utils/transaction";
import { DateRangeFilter } from "./DateRangeFilter";

type Mode = "harian" | "bulanan";

interface Periode {
  key: string;
  label: string;
  transaksi: number;
  produk: number;
  pendapatan: number;
}

function labelPeriode(key: string, mode: Mode) {
  if (mode === "bulanan") {
    return new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric" }).format(
      new Date(`${key}-01T00:00:00`),
    );
  }
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(
    new Date(`${key}T00:00:00`),
  );
}

function unduhCsv(rows: Transaction[]) {
  const header = [
    "No. Transaksi",
    "Tanggal",
    "Pelanggan",
    "Diproses Oleh",
    "Status Pesanan",
    "Metode",
    "Status",
    "Subtotal (Rp)",
    "Pajak (Rp)",
    "Ongkir (Rp)",
    "Total (Rp)",
  ];
  const baris = rows.map((t) => [
    t.id,
    toDateKey(t.date),
    t.customerName,
    t.handledBy || "-",
    t.orderStatus,
    t.method,
    t.status,
    toRupiah(t.subtotal),
    toRupiah(t.tax),
    toRupiah(t.shipping),
    toRupiah(t.total),
  ]);
  const escape = (cell: string | number) => `"${String(cell).replace(/"/g, '""')}"`;
  const isi = [header, ...baris].map((row) => row.map(escape).join(";")).join("\r\n");
  const blob = new Blob([`\uFEFFsep=;\r\n${isi}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `laporan-keuangan-nusadigital-${toDateKey(new Date())}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function FinancialReport({ transactions }: { transactions: Transaction[] }) {
  const [range, setRange] = useState<DateRange>({ start: "", end: "" });
  const [mode, setMode] = useState<Mode>("bulanan");

  const filtered = useMemo(() => filterByRange(transactions, range), [transactions, range]);
  const berhasil = useMemo(() => filtered.filter((t) => t.status === "Berhasil"), [filtered]);

  const pendapatan = berhasil.reduce((sum, t) => sum + t.total, 0);
  const produkTerjual = berhasil.reduce((sum, t) => sum + jumlahProduk(t), 0);
  const rataRata = berhasil.length > 0 ? pendapatan / berhasil.length : 0;

  const periode = useMemo<Periode[]>(() => {
    const map = new Map<string, Periode>();
    for (const t of berhasil) {
      const dateKey = toDateKey(t.date);
      const key = mode === "bulanan" ? dateKey.slice(0, 7) : dateKey;
      const current = map.get(key) ?? {
        key,
        label: labelPeriode(key, mode),
        transaksi: 0,
        produk: 0,
        pendapatan: 0,
      };
      current.transaksi += 1;
      current.produk += jumlahProduk(t);
      current.pendapatan += t.total;
      map.set(key, current);
    }
    return [...map.values()].sort((a, b) => a.key.localeCompare(b.key));
  }, [berhasil, mode]);

  const dataGrafik = periode.map((p) => ({ label: p.label, Pendapatan: toRupiah(p.pendapatan) }));

  const kartu = [
    { label: "Total Pendapatan", nilai: formatRupiah(pendapatan), ikon: Wallet, warna: "text-blue-400" },
    { label: "Jumlah Transaksi", nilai: String(berhasil.length), ikon: Receipt, warna: "text-green-400" },
    { label: "Produk Terjual", nilai: String(produkTerjual), ikon: ShoppingBag, warna: "text-purple-400" },
    { label: "Rata-rata Transaksi", nilai: formatRupiah(rataRata), ikon: TrendingUp, warna: "text-orange-400" },
  ];

  const rentangLabel =
    range.start || range.end
      ? `${range.start ? formatTanggalIndonesia(range.start) : "Awal"} - ${
          range.end ? formatTanggalIndonesia(range.end) : "Sekarang"
        }`
      : "Semua tanggal";

  return (
    <section className="print-report space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-white">Laporan Keuangan</h2>
          <p className="mt-1 text-sm text-gray-400">
            Periode: {rentangLabel}. Hanya transaksi berstatus Berhasil yang dihitung.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button
            onClick={() => unduhCsv(urutkanTerbaru(filtered))}
            className="flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900 px-4 py-2 text-sm text-gray-200 transition hover:border-green-500 hover:text-white"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Ekspor Excel (CSV)
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900 px-4 py-2 text-sm text-gray-200 transition hover:border-blue-500 hover:text-white"
          >
            <Printer className="h-4 w-4" />
            Ekspor PDF
          </button>
        </div>
      </div>

      <DateRangeFilter value={range} onChange={setRange} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kartu.map(({ label, nilai, ikon: Ikon, warna }) => (
          <div key={label} className="rounded-xl border border-gray-800 bg-gray-900 p-5">
            <Ikon className={`mb-3 h-6 w-6 ${warna}`} />
            <p className="text-sm text-gray-400">{label}</p>
            <p className="mt-1 text-xl text-white">{nilai}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
        <div className="no-print mb-4 flex items-center justify-between gap-3">
          <h3 className="text-white">Grafik Pendapatan</h3>
          <div className="flex rounded-lg border border-gray-800 bg-gray-950 p-1">
            {(["harian", "bulanan"] as Mode[]).map((item) => (
              <button
                key={item}
                onClick={() => setMode(item)}
                className={`rounded-md px-4 py-1.5 text-sm capitalize transition ${
                  mode === item ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                {item === "harian" ? "Per Hari" : "Per Bulan"}
              </button>
            ))}
          </div>
        </div>

        {dataGrafik.length === 0 ? (
          <p className="py-16 text-center text-gray-500">Belum ada data pendapatan pada periode ini.</p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataGrafik} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="label" stroke="#6b7280" tick={{ fontSize: 12 }} />
                <YAxis
                  stroke="#6b7280"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value: number) => formatRupiahRingkas(value)}
                  width={72}
                />
                <Tooltip
                  cursor={{ fill: "rgba(59,130,246,0.1)" }}
                  formatter={(value: number) => [formatRupiahLangsung(value), "Pendapatan"]}
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid #374151",
                    borderRadius: 8,
                    color: "#fff",
                  }}
                />
                <Bar dataKey="Pendapatan" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900">
        <div className="border-b border-gray-800 p-4">
          <h3 className="text-white">Rincian Pendapatan {mode === "harian" ? "per Hari" : "per Bulan"}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px]">
            <thead className="bg-gray-950 text-left text-xs text-gray-500">
              <tr>
                <th className="p-3 font-normal">{mode === "harian" ? "Tanggal" : "Bulan"}</th>
                <th className="p-3 font-normal">Transaksi</th>
                <th className="p-3 font-normal">Produk Terjual</th>
                <th className="p-3 text-right font-normal">Pendapatan</th>
              </tr>
            </thead>
            <tbody>
              {periode.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-sm text-gray-500">
                    Tidak ada data pada periode ini.
                  </td>
                </tr>
              ) : (
                periode.map((p) => (
                  <tr key={p.key} className="border-t border-gray-800">
                    <td className="p-3 text-sm text-gray-300">{p.label}</td>
                    <td className="p-3 text-sm text-gray-300">{p.transaksi}</td>
                    <td className="p-3 text-sm text-gray-300">{p.produk}</td>
                    <td className="p-3 text-right text-sm text-white">{formatRupiah(p.pendapatan)}</td>
                  </tr>
                ))
              )}
            </tbody>
            {periode.length > 0 && (
              <tfoot>
                <tr className="border-t border-gray-700 bg-gray-950">
                  <td className="p-3 text-sm text-white">Total</td>
                  <td className="p-3 text-sm text-white">{berhasil.length}</td>
                  <td className="p-3 text-sm text-white">{produkTerjual}</td>
                  <td className="p-3 text-right text-sm text-blue-400">{formatRupiah(pendapatan)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </section>
  );
}
