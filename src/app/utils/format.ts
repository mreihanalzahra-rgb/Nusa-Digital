// Kurs tetap: harga di data produk memakai "satuan internal" (mirip dolar), 1 satuan = Rp 15.000
export const RUPIAH_PER_DOLLAR = 15000;

// Mengubah satuan internal menjadi angka Rupiah
export function toRupiah(value: number) {
  // Dikalikan kurs lalu dibulatkan ke bilangan bulat terdekat (tidak ada Rupiah desimal)
  return Math.round(value * RUPIAH_PER_DOLLAR);
}

// Kebalikan toRupiah: mengubah Rupiah menjadi satuan internal
export function fromRupiah(rupiah: number) {
  // Dibagi kurs yang sama
  return rupiah / RUPIAH_PER_DOLLAR;
}

/** Format dari satuan internal toko ke Rupiah, contoh: Rp 250.000 */
export function formatRupiah(value: number) {
  // Ubah dulu ke Rupiah, lalu serahkan ke fungsi pemformat teks di bawah
  return formatRupiahLangsung(toRupiah(value));
}

/** Format angka yang sudah dalam Rupiah */
export function formatRupiahLangsung(rupiah: number) {
  // Intl.NumberFormat = pemformat angka bawaan browser; "id-ID" = aturan penulisan Indonesia (titik sebagai pemisah ribuan)
  return new Intl.NumberFormat("id-ID", {
    // Tampilkan sebagai mata uang
    style: "currency",
    // Mata uangnya Rupiah (simbol "Rp")
    currency: "IDR",
    // Tanpa angka di belakang koma
    maximumFractionDigits: 0,
  // Terapkan format ke angka yang diberikan
  }).format(rupiah);
}

// Format singkat untuk angka besar di grafik, contoh: "Rp 47,3 jt"
export function formatRupiahRingkas(rupiah: number) {
  // Awalan "Rp " + angka yang sudah dipadatkan oleh Intl (template literal memakai tanda backtick)
  return `Rp ${new Intl.NumberFormat("id-ID", {
    // "compact" memendekkan angka (juta, miliar) agar muat di label grafik
    notation: "compact",
    // Maksimal satu angka di belakang koma
    maximumFractionDigits: 1,
  // Terapkan format ke angka Rupiah
  }).format(rupiah)}`;
}

// Mengubah tanggal menjadi teks Indonesia, contoh: "5 November 2026"
export function formatTanggalIndonesia(value: string | Date) {
  // Intl.DateTimeFormat = pemformat tanggal bawaan browser dengan aturan bahasa Indonesia
  return new Intl.DateTimeFormat("id-ID", {
    // Hari ditulis angka biasa (5, bukan 05)
    day: "numeric",
    // Bulan ditulis lengkap (November)
    month: "long",
    // Tahun ditulis 4 angka
    year: "numeric",
  // new Date(value) mengubah teks/tanggal menjadi objek tanggal, lalu diformat
  }).format(new Date(value));
}

// Mengambil jam saja dari sebuah tanggal, contoh: "16.20"
export function formatJam(value: string | Date) {
  // Pemformat tanggal/waktu berbahasa Indonesia
  return new Intl.DateTimeFormat("id-ID", {
    // Jam 2 digit (09, bukan 9)
    hour: "2-digit",
    // Menit 2 digit
    minute: "2-digit",
    // false = pakai format 24 jam (tanpa AM/PM)
    hour12: false,
  // Ubah nilai masukan menjadi tanggal lalu format
  }).format(new Date(value));
}

// Gabungan tanggal dan jam, contoh: "5 November 2026, 16.20" (tampil di tabel transaksi)
export function formatTanggalWaktu(value: string | Date) {
  // Menyambung hasil dua fungsi di atas dengan tanda koma
  return `${formatTanggalIndonesia(value)}, ${formatJam(value)}`;
}

/** Kunci tanggal lokal berformat YYYY-MM-DD, dipakai untuk filter dan pengelompokan */
export function toDateKey(value: string | Date) {
  // Ubah masukan menjadi objek tanggal
  const d = new Date(value);
  // getMonth() mulai dari 0 (Januari = 0), jadi ditambah 1; padStart membuat selalu 2 digit ("03")
  const month = String(d.getMonth() + 1).padStart(2, "0");
  // Tanggal (1-31) dibuat 2 digit juga
  const day = String(d.getDate()).padStart(2, "0");
  // Susun menjadi teks "2026-11-05" yang mudah dibandingkan urutannya
  return `${d.getFullYear()}-${month}-${day}`;
}
