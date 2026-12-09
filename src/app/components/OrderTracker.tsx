import { useState } from "react";
import { CheckCircle2, Clock, Package, Truck, XCircle } from "lucide-react";
import type { StatusPesanan, Transaction } from "../types/transaction";
import { formatTanggalWaktu } from "../utils/format";
import { ALUR_PESANAN, keteranganFoto, keteranganStatus } from "../utils/order";

const ikon = {
  "Menunggu Konfirmasi": Clock,
  Dikemas: Package,
  Dikirim: Truck,
  Diterima: CheckCircle2,
  Dibatalkan: XCircle,
} satisfies Record<StatusPesanan, typeof Clock>;

const namaTahap: Record<StatusPesanan, string> = {
  "Menunggu Konfirmasi": "Pesanan Dibuat",
  Dikemas: "Dikemas",
  Dikirim: "Dikirim",
  Diterima: "Diterima",
  Dibatalkan: "Dibatalkan",
};

/** Lini masa perjalanan pesanan: dikemas, dikirim, diterima */
export function OrderTracker({ transaction }: { transaction: Transaction }) {
  const [zoom, setZoom] = useState<string | null>(null);
  const dibatalkan = transaction.orderStatus === "Dibatalkan";
  const tahap: StatusPesanan[] = dibatalkan
    ? [...ALUR_PESANAN.filter((s) => transaction.tracking.some((e) => e.status === s)), "Dibatalkan"]
    : ALUR_PESANAN;

  return (
    <>
    <ol className="space-y-0" aria-label="Alur pesanan">
      {tahap.map((status, index) => {
        const events = transaction.tracking.filter((e) => e.status === status);
        const tercapai = events.length > 0;
        const terakhir = index === tahap.length - 1;
        const aktif = tercapai && transaction.orderStatus === status;
        const Ikon = ikon[status];

        const warnaBulat = !tercapai
          ? "border-gray-700 bg-gray-900 text-gray-600"
          : status === "Dibatalkan"
            ? "border-red-500 bg-red-500/20 text-red-400"
            : aktif
              ? "border-blue-500 bg-blue-600 text-white"
              : "border-green-500 bg-green-500/20 text-green-400";

        return (
          <li key={status} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${warnaBulat}`}>
                <Ikon className="h-4 w-4" />
              </span>
              {!terakhir && (
                <span className={`my-1 w-0.5 flex-1 min-h-8 ${tercapai && !aktif ? "bg-green-500/50" : "bg-gray-800"}`} />
              )}
            </div>
            <div className={`pb-6 ${terakhir ? "pb-0" : ""}`}>
              <p className={`text-sm ${tercapai ? "text-white" : "text-gray-500"}`}>
                {namaTahap[status]}
                {aktif && status !== "Dibatalkan" && (
                  <span className="ml-2 rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] uppercase tracking-wider text-blue-400">
                    Saat ini
                  </span>
                )}
              </p>
              {tercapai ? (
                <div className="space-y-2">
                  {events.map((event, i) => (
                    <div key={`${event.at}-${i}`}>
                      <p className="text-xs text-gray-500">
                        {formatTanggalWaktu(event.at)}
                        {event.by && ` · ${event.by === (event.peran ?? "Admin") ? event.by : `${event.peran ?? "Admin"} ${event.by}`}`}
                      </p>
                      {event.note && <p className="mt-0.5 text-sm text-gray-300">{event.note}</p>}
                      {event.photo && (
                        <button type="button" onClick={() => setZoom(event.photo ?? null)} className="mt-2 block text-left">
                          <img
                            src={event.photo}
                            alt={keteranganFoto[event.status] ?? "Foto bukti"}
                            className="h-24 w-24 rounded-lg border border-gray-700 object-cover"
                          />
                          <span className="mt-1 block text-[11px] text-gray-500">
                            {keteranganFoto[event.status] ?? "Foto bukti"} (ketuk untuk memperbesar)
                          </span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-600">{keteranganStatus[status]}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
    {zoom && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Foto bukti"
        className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4"
        onClick={() => setZoom(null)}
      >
        <img src={zoom} alt="Foto bukti diperbesar" className="max-h-full max-w-full rounded-lg object-contain" />
      </div>
    )}
    </>
  );
}
