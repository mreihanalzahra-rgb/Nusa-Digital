// "type" dengan tanda | berarti nilainya hanya boleh salah satu dari pilihan yang ditulis (mirip ENUM di database)
// Pilihan cara membayar yang tersedia di halaman checkout
export type MetodePembayaran = "Midtrans" | "Transfer Bank" | "E-Wallet (QRIS)" | "Bayar di Tempat (COD)";

/** Status pembayaran. "Dibatalkan" tidak dihitung sebagai pendapatan. */
// Hanya dua kemungkinan: pembayaran berhasil atau dibatalkan
export type StatusTransaksi = "Berhasil" | "Dibatalkan";

/** Status perjalanan pesanan yang dilihat pelanggan dan dikelola admin */
// Tahapan pesanan dari masuk sampai sampai di tujuan (atau dibatalkan)
export type StatusPesanan = "Menunggu Konfirmasi" | "Dikemas" | "Dikirim" | "Diterima" | "Dibatalkan";

// Satu catatan riwayat perjalanan pesanan (satu baris di timeline pelacakan)
export interface TrackingEvent {
  // Status pesanan pada saat catatan ini dibuat
  status: StatusPesanan;
  /** Waktu perubahan status (ISO) */
  // Waktu kejadian dalam format teks standar ISO, contoh "2026-11-05T16:20:00.000Z"
  at: string;
  /** Info dari admin atau kurir untuk pelanggan */
  // Catatan tambahan (opsional) yang bisa dibaca pelanggan
  note?: string;
  /** Nama petugas yang mencatat (admin atau kurir) */
  // Nama petugas yang membuat catatan (opsional)
  by?: string;
  // Peran petugas tersebut: Admin atau Kurir (opsional)
  peran?: "Admin" | "Kurir";
  /** Foto bukti (data URL), misalnya bukti barang diserahkan ke kurir atau sudah diterima */
  // Foto bukti yang disimpan sebagai teks panjang (data URL), opsional
  photo?: string;
}

// Satu jenis barang di dalam sebuah pesanan
export interface TransactionItem {
  // Nomor produk yang dibeli (merujuk ke Product.id)
  productId: number;
  // Nama produk saat dibeli (disalin supaya struk lama tidak berubah kalau nama produk diganti)
  name: string;
  /** Harga satuan dalam satuan internal toko (dikali 15.000 saat ditampilkan sebagai Rupiah) */
  // Harga satuan saat dibeli
  price: number;
  // Jumlah barang yang dibeli
  quantity: number;
}

// Satu transaksi/pesanan lengkap (inilah yang tampil di tabel Pesanan Masuk dan riwayat pelanggan)
export interface Transaction {
  // Nomor transaksi, contoh "TRX-20261105-016"
  id: string;
  /** Waktu transaksi dalam format ISO */
  // Tanggal dan jam pesanan dibuat
  date: string;
  // Nama pelanggan yang memesan
  customerName: string;
  // Username pelanggan (dipakai untuk menampilkan riwayat milik pelanggan itu saja)
  customerUsername: string;
  /** Nama admin yang terakhir memproses pesanan; kosong jika belum diproses */
  // Admin penanggung jawab pesanan
  handledBy: string;
  // Daftar barang yang dibeli
  items: TransactionItem[];
  // Jumlah harga semua barang sebelum pajak dan ongkir
  subtotal: number;
  // Pajak (10% dari subtotal)
  tax: number;
  // Ongkos kirim
  shipping: number;
  // Total akhir yang dibayar = subtotal + pajak + ongkir
  total: number;
  // Metode pembayaran yang dipilih
  method: MetodePembayaran;
  // Status pembayaran (Berhasil/Dibatalkan)
  status: StatusTransaksi;
  // Status perjalanan pesanan (Menunggu Konfirmasi sampai Diterima)
  orderStatus: StatusPesanan;
  // Riwayat semua perubahan status pesanan
  tracking: TrackingEvent[];
  // Alamat tujuan pengiriman (opsional)
  shippingAddress?: string;
  /** Rincian metode, misalnya "Midtrans - QRIS" */
  // Detail tambahan metode pembayaran (opsional)
  paymentDetail?: string;
  /** Order ID di Midtrans (hanya untuk pembayaran Midtrans) */
  // Nomor order dari Midtrans (opsional, hanya untuk pembayaran Midtrans)
  midtransOrderId?: string;
}
