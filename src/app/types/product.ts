// "interface" adalah cetakan/bentuk data. Product menggambarkan satu produk yang dijual di toko
export interface Product {
  // Nomor unik produk (dipakai untuk mencari produk tertentu)
  id: number;
  // Nama produk yang tampil di kartu produk
  name: string;
  // Deskripsi panjang produk di halaman detail
  description: string;
  // Harga dalam satuan internal toko (dikali 15.000 saat ditampilkan sebagai Rupiah)
  price: number;
  // Kategori produk, misalnya "Mouse" atau "Keyboard" (dipakai untuk filter)
  category: string;
  // Alamat (URL) gambar produk
  image: string;
  // Nilai bintang produk, misalnya 4.5
  rating: number;
  // Jumlah ulasan yang masuk
  reviews: number;
  // true = stok tersedia, false = stok habis
  inStock: boolean;
  // Daftar fitur unggulan; tanda "?" berarti boleh tidak diisi
  features?: string[];
}

// CartItem menggambarkan satu baris di keranjang belanja
export interface CartItem {
  // Produk yang dimasukkan ke keranjang
  product: Product;
  // Jumlah produk tersebut yang dibeli
  quantity: number;
}
