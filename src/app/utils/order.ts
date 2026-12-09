// Mengimpor bentuk data status pesanan dan transaksi (hanya tipe)
import type { StatusPesanan, Transaction } from "../types/transaction";

/** Urutan perjalanan pesanan yang normal */
// Alur normal pesanan dari awal sampai selesai (urutan di array = urutan tahapan)
export const ALUR_PESANAN: StatusPesanan[] = ["Menunggu Konfirmasi", "Dikemas", "Dikirim", "Diterima"];

// Semua status yang mungkin: alur normal ditambah "Dibatalkan" (dipakai untuk tombol filter di admin)
export const SEMUA_STATUS_PESANAN: StatusPesanan[] = [...ALUR_PESANAN, "Dibatalkan"];

// Tabel aturan "langkah berikutnya": untuk tiap status, apa status selanjutnya, teks tombolnya, dan catatan otomatisnya
// Partial = tidak semua status harus punya langkah berikutnya (Diterima dan Dibatalkan sudah selesai)
export const LANGKAH_BERIKUTNYA: Partial<
  // Kuncinya nama status; isinya objek berisi next, tombol, dan catatan
  Record<StatusPesanan, { next: StatusPesanan; tombol: string; catatan: string }>
> = {
  // Jika status sekarang "Menunggu Konfirmasi":
  "Menunggu Konfirmasi": {
    // status berikutnya adalah Dikemas
    next: "Dikemas",
    // tulisan pada tombol admin
    tombol: "Terima dan Kemas Pesanan",
    // catatan otomatis yang masuk ke riwayat pelacakan
    catatan: "Pesanan diterima dan sedang dikemas.",
  },
  // Jika status sekarang "Dikemas":
  Dikemas: {
    // status berikutnya adalah Dikirim
    next: "Dikirim",
    // tulisan pada tombol admin
    tombol: "Kirim Pesanan",
    // catatan otomatis ke riwayat pelacakan
    catatan: "Pesanan sudah diserahkan ke kurir.",
  },
  // Jika status sekarang "Dikirim":
  Dikirim: {
    // status berikutnya adalah Diterima
    next: "Diterima",
    // tulisan pada tombol admin
    tombol: "Tandai Sudah Diterima",
    // catatan otomatis ke riwayat pelacakan
    catatan: "Pesanan sudah diterima pelanggan.",
  },
};

// Kelas warna Tailwind untuk "lencana" tiap status (latar transparan + warna teks)
export const warnaStatusPesanan: Record<StatusPesanan, string> = {
  // Kuning untuk status menunggu
  "Menunggu Konfirmasi": "bg-yellow-500/20 text-yellow-400",
  // Biru untuk dikemas
  Dikemas: "bg-blue-500/20 text-blue-400",
  // Ungu untuk dikirim
  Dikirim: "bg-purple-500/20 text-purple-400",
  // Hijau untuk diterima (sukses)
  Diterima: "bg-green-500/20 text-green-400",
  // Merah untuk dibatalkan
  Dibatalkan: "bg-red-500/20 text-red-400",
};

// Kalimat penjelasan singkat tiap status yang ditampilkan ke pelanggan
export const keteranganStatus: Record<StatusPesanan, string> = {
  // Penjelasan untuk status menunggu
  "Menunggu Konfirmasi": "Pembayaran berhasil, menunggu admin menerima pesanan",
  // Penjelasan untuk dikemas
  Dikemas: "Pesanan sedang disiapkan dan dikemas",
  // Penjelasan untuk dikirim
  Dikirim: "Pesanan dalam perjalanan ke alamat Anda",
  // Penjelasan untuk diterima
  Diterima: "Pesanan sudah sampai di tujuan",
  // Penjelasan untuk dibatalkan
  Dibatalkan: "Pesanan dibatalkan",
};

// Menentukan apakah pesanan masih boleh dibatalkan
export function bisaDibatalkan(status: StatusPesanan) {
  // Hanya boleh dibatalkan sebelum barang dikirim (saat menunggu atau dikemas)
  return status === "Menunggu Konfirmasi" || status === "Dikemas";
}

// Peran petugas yang boleh mengubah status: Admin atau Kurir
export type PeranPetugas = "Admin" | "Kurir";

/** Tahap yang wajib disertai foto bukti dari admin */
// Saat pindah ke Dikirim atau Diterima, admin wajib mengunggah foto bukti
export const FOTO_WAJIB: StatusPesanan[] = ["Dikirim", "Diterima"];

// Teks petunjuk untuk kolom foto bukti pada tiap tahap
export const keteranganFoto: Partial<Record<StatusPesanan, string>> = {
  // Petunjuk foto saat tahap Dikirim
  Dikirim: "Bukti barang sudah diserahkan ke kurir",
  // Petunjuk foto saat tahap Diterima
  Diterima: "Bukti barang sudah diterima",
};

/** Aturan perubahan status oleh admin, termasuk kewajiban foto bukti */
// Mengecek apakah admin boleh memindahkan pesanan dari status "dari" ke status "ke"
export function bolehPerbarui(dari: StatusPesanan, ke: StatusPesanan, foto?: string) {
  // Jika perpindahan status itu sendiri tidak diizinkan, langsung tolak
  if (!bolehPindahStatus(dari, ke, "Admin")) return false;
  // Boleh jika tahap tujuan tidak wajib foto, ATAU foto sudah dilampirkan (!! mengubah teks foto jadi true/false)
  return !FOTO_WAJIB.includes(ke) || !!foto;
}

// Aturan inti perpindahan status; peran bawaannya Admin
export function bolehPindahStatus(dari: StatusPesanan, ke: StatusPesanan, peran: PeranPetugas = "Admin") {
  // Kurir hanya boleh menandai paket yang sedang dikirim sebagai diterima
  // Untuk kurir: hanya sah jika dari "Dikirim" ke "Diterima"
  if (peran === "Kurir") return dari === "Dikirim" && ke === "Diterima";
  // Untuk admin: pembatalan sah selama pesanan belum dikirim
  if (ke === "Dibatalkan") return bisaDibatalkan(dari);
  // Selain itu admin hanya boleh maju satu langkah sesuai tabel LANGKAH_BERIKUTNYA ("?." aman jika langkahnya tidak ada)
  return LANGKAH_BERIKUTNYA[dari]?.next === ke;
}

// Membuat salinan transaksi dengan status baru plus catatan di riwayat pelacakan
export function perbaruiPesanan(
  // Transaksi yang akan diperbarui
  transaction: Transaction,
  // Status tujuan
  status: StatusPesanan,
  // Nama petugas yang melakukan perubahan
  petugas: string,
  // Catatan tambahan dari petugas (opsional)
  note?: string,
  // Peran petugas, bawaannya Admin
  peran: PeranPetugas = "Admin",
  // Foto bukti (opsional)
  foto?: string,
): Transaction {
  // Catatan bawaan jika petugas tidak menulis catatan sendiri
  const bawaan =
    // Kalau dibatalkan, catatannya pesan pembatalan
    status === "Dibatalkan"
      ? "Pesanan dibatalkan oleh admin."
      // Selain itu pakai catatan dari tabel langkah (atau teks kosong bila tidak ada)
      : (LANGKAH_BERIKUTNYA[transaction.orderStatus]?.catatan ?? "");

  // Mengembalikan transaksi baru (data lama tidak diubah langsung, sesuai kebiasaan React)
  return {
    // Salin semua isi transaksi lama
    ...transaction,
    // Timpa status pesanan dengan status baru
    orderStatus: status,
    // Jika dibatalkan, status pembayaran ikut "Dibatalkan" (tidak dihitung pendapatan); selain itu tetap
    status: status === "Dibatalkan" ? "Dibatalkan" : transaction.status,
    // "Diproses oleh" di struk tetap nama admin, bukan kurir
    // Nama penanggung jawab diganti hanya bila yang mengubah adalah admin
    handledBy: peran === "Admin" ? petugas : transaction.handledBy,
    // Riwayat pelacakan: semua catatan lama + satu catatan baru di akhir
    tracking: [
      // Catatan lama dipertahankan
      ...transaction.tracking,
      // Catatan baru: status, waktu sekarang, isi catatan (atau bawaan), nama petugas, peran, dan foto
      { status, at: new Date().toISOString(), note: note?.trim() || bawaan, by: petugas, peran, photo: foto },
    ],
  };
}

/** Menambah info perjalanan pesanan tanpa mengubah statusnya */
// Menambah catatan ke riwayat tanpa memindahkan status
export function tambahInfoPesanan(
  // Transaksi yang diberi catatan
  transaction: Transaction,
  // Nama petugas pembuat catatan
  petugas: string,
  // Isi catatan
  note: string,
  // Peran petugas, bawaannya Admin
  peran: PeranPetugas = "Admin",
): Transaction {
  // trim() membuang spasi di awal/akhir catatan
  const catatan = note.trim();
  // Pesanan dianggap selesai jika sudah Diterima atau Dibatalkan
  const selesai = transaction.orderStatus === "Diterima" || transaction.orderStatus === "Dibatalkan";
  // Tidak ada yang berubah jika catatan kosong atau pesanan sudah selesai
  if (!catatan || selesai) return transaction;
  // Kurir hanya boleh memberi catatan saat paket sedang dikirim
  if (peran === "Kurir" && transaction.orderStatus !== "Dikirim") return transaction;
  // Mengembalikan transaksi baru dengan satu catatan tambahan
  return {
    // Salin isi transaksi lama
    ...transaction,
    // Riwayat lama + catatan baru dengan status yang sama seperti sekarang
    tracking: [
      // Catatan lama dipertahankan
      ...transaction.tracking,
      // Catatan baru: status tetap, waktu sekarang, isi catatan, petugas, dan peran
      { status: transaction.orderStatus, at: new Date().toISOString(), note: catatan, by: petugas, peran },
    ],
  };
}
