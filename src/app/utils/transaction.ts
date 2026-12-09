// Mengimpor bentuk data Transaction (hanya sebagai tipe, tidak ikut dibawa ke hasil build)
import type { Transaction } from "../types/transaction";
// Mengimpor fungsi pembantu untuk konversi Rupiah dan kunci tanggal dari format.ts
import { fromRupiah, toDateKey, toRupiah } from "./format";

// Tarif pajak 10% (0,1) yang dikenakan pada subtotal
export const TARIF_PAJAK = 0.1;
// Ongkos kirim tetap Rp 20.000
export const ONGKIR_FLAT_RUPIAH = 20000;
// Belanja minimal Rp 750.000 mendapat gratis ongkir
export const GRATIS_ONGKIR_MIN_RUPIAH = 750000;

// Bentuk data rentang tanggal untuk filter laporan
export interface DateRange {
  // Tanggal awal (format YYYY-MM-DD); teks kosong berarti tanpa batas awal
  start: string;
  // Tanggal akhir (format YYYY-MM-DD); teks kosong berarti tanpa batas akhir
  end: string;
}

// Menghitung rincian biaya: subtotal, pajak, ongkir, dan total
export function hitungRincian(
  // Daftar barang: cukup harga satuan dan jumlahnya
  items: Array<{ price: number; quantity: number }>,
  // kirim = true jika barang dikirim (kena ongkir), false jika diambil sendiri
  options: { kirim: boolean },
) {
  // reduce menjumlahkan (harga x jumlah) semua barang, mulai dari 0
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // Pajak = 10% dari subtotal
  const tax = subtotal * TARIF_PAJAK;
  // Cek apakah subtotal (dalam Rupiah) sudah mencapai batas gratis ongkir
  const gratisOngkir = toRupiah(subtotal) >= GRATIS_ONGKIR_MIN_RUPIAH;
  // Ongkir hanya dikenakan jika:
  const shipping =
    // barang dikirim, keranjang tidak kosong, dan belum gratis ongkir; selain itu ongkir 0
    options.kirim && items.length > 0 && !gratisOngkir ? fromRupiah(ONGKIR_FLAT_RUPIAH) : 0;
  // Mengembalikan keempat angka sekaligus; total = subtotal + pajak + ongkir
  return { subtotal, tax, shipping, total: subtotal + tax + shipping };
}

// Menyaring transaksi yang tanggalnya berada di dalam rentang tertentu
export function filterByRange(transactions: Transaction[], range: DateRange) {
  // filter mempertahankan hanya transaksi yang hasilnya true
  return transactions.filter((transaction) => {
    // Ubah tanggal transaksi menjadi kunci "YYYY-MM-DD"
    const key = toDateKey(transaction.date);
    // Lolos jika (tidak ada batas awal ATAU tanggal >= awal) DAN (tidak ada batas akhir ATAU tanggal <= akhir)
    return (!range.start || key >= range.start) && (!range.end || key <= range.end);
  });
}

// Mengurutkan transaksi dari yang paling baru ke paling lama
export function urutkanTerbaru(transactions: Transaction[]) {
  // [...transactions] membuat salinan agar array asli tidak berubah, lalu sort mengurutkan salinannya
  return [...transactions].sort(
    // getTime() = tanggal dalam milidetik; b - a membuat yang lebih baru berada di depan
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

// Menghitung total jumlah barang (bukan jenis barang) dalam satu transaksi
export function jumlahProduk(transaction: Transaction) {
  // Menjumlahkan quantity semua item, mulai dari 0
  return transaction.items.reduce((sum, item) => sum + item.quantity, 0);
}
