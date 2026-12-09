import { products } from "./products";
import type { MetodePembayaran, StatusPesanan, StatusTransaksi, Transaction, TrackingEvent } from "../types/transaction";
import { hitungRincian } from "../utils/transaction";
import { ALUR_PESANAN } from "../utils/order";

const pelanggan = {
  romi: { name: "Romi", username: "romi" },
  budi: { name: "Budi Santoso", username: "budi" },
  siti: { name: "Siti Rahma", username: "siti" },
  andi: { name: "Andi Wijaya", username: "andi" },
  dewi: { name: "Dewi Lestari", username: "dewi" },
  rizky: { name: "Rizky Pratama", username: "rizky" },
};

type Seed = [
  date: string,
  who: keyof typeof pelanggan,
  method: MetodePembayaran,
  items: Array<[productId: number, quantity: number]>,
  orderStatus: StatusPesanan,
];

const seeds: Seed[] = [
  ["2026-08-05T10:15:00", "budi", "Transfer Bank", [[1, 1], [7, 1]], "Diterima"],
  ["2026-08-12T14:40:00", "andi", "Transfer Bank", [[2, 1]], "Diterima"],
  ["2026-08-21T09:05:00", "siti", "E-Wallet (QRIS)", [[3, 1]], "Diterima"],
  ["2026-09-02T16:30:00", "romi", "Transfer Bank", [[4, 1], [5, 2]], "Diterima"],
  ["2026-09-15T19:45:00", "andi", "Bayar di Tempat (COD)", [[8, 1]], "Dibatalkan"],
  ["2026-09-23T13:10:00", "dewi", "E-Wallet (QRIS)", [[9, 1], [10, 1]], "Diterima"],
  ["2026-09-30T15:55:00", "rizky", "E-Wallet (QRIS)", [[11, 1]], "Diterima"],
  ["2026-10-04T10:30:00", "romi", "E-Wallet (QRIS)", [[12, 1], [1, 1]], "Diterima"],
  ["2026-10-10T17:25:00", "rizky", "Transfer Bank", [[13, 1], [14, 1]], "Diterima"],
  ["2026-10-12T11:20:00", "dewi", "Bayar di Tempat (COD)", [[6, 2]], "Diterima"],
  ["2026-10-17T12:00:00", "budi", "E-Wallet (QRIS)", [[15, 3]], "Diterima"],
  ["2026-10-24T20:15:00", "romi", "Bayar di Tempat (COD)", [[16, 1]], "Diterima"],
  ["2026-10-29T09:50:00", "siti", "Transfer Bank", [[2, 1], [3, 1]], "Diterima"],
  ["2026-11-02T14:05:00", "romi", "Transfer Bank", [[17, 1], [18, 1]], "Dikirim"],
  ["2026-11-04T11:35:00", "dewi", "E-Wallet (QRIS)", [[19, 2]], "Dikemas"],
  ["2026-11-05T16:20:00", "andi", "Transfer Bank", [[20, 1], [21, 1]], "Menunggu Konfirmasi"],
];

const JAM = 60 * 60 * 1000;

function buatTracking(date: string, target: StatusPesanan, index: number): TrackingEvent[] {
  const awal = new Date(date).getTime();
  const pada = (selisih: number) => new Date(awal + selisih).toISOString();
  const events: TrackingEvent[] = [
    { status: "Menunggu Konfirmasi", at: pada(0), note: "Pembayaran berhasil. Menunggu konfirmasi admin." },
  ];

  if (target === "Dibatalkan") {
    events.push({ status: "Dibatalkan", at: pada(2 * JAM), note: "Pesanan dibatalkan oleh admin: stok sedang kosong." });
    return events;
  }

  const tahap = ALUR_PESANAN.indexOf(target);
  if (tahap >= 1) events.push({ status: "Dikemas", at: pada(3 * JAM), note: "Pesanan diterima dan sedang dikemas." });
  if (tahap >= 2) {
    events.push({
      status: "Dikirim",
      at: pada(27 * JAM),
      note: `Dikirim via JNE, nomor resi JNE00${120000 + index * 731}.`,
    });
  }
  if (tahap >= 3) events.push({ status: "Diterima", at: pada(75 * JAM), note: "Pesanan sudah diterima pelanggan." });
  return events;
}

export const seedTransactions: Transaction[] = seeds
  .map(([date, who, method, rawItems, orderStatus], index) => {
    const items = rawItems.flatMap(([productId, quantity]) => {
      const product = products.find((p) => p.id === productId);
      return product ? [{ productId, name: product.name, price: product.price, quantity }] : [];
    });
    const customer = pelanggan[who];
    const tanggal = date.slice(0, 10).replace(/-/g, "");
    const status: StatusTransaksi = orderStatus === "Dibatalkan" ? "Dibatalkan" : "Berhasil";

    return {
      id: `TRX-${tanggal}-${String(index + 1).padStart(3, "0")}`,
      date,
      customerName: customer.name,
      customerUsername: customer.username,
      handledBy: orderStatus === "Menunggu Konfirmasi" ? "" : "Rehan",
      items,
      ...hitungRincian(items, { kirim: true }),
      method,
      status,
      orderStatus,
      tracking: buatTracking(date, orderStatus, index),
      shippingAddress: "Depok, Jawa Barat",
    } satisfies Transaction;
  })
  .filter((transaction) => transaction.items.length > 0);
