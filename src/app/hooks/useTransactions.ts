// Hook React: useState (menyimpan data), useEffect (aksi saat data berubah), useCallback (mengingat fungsi)
import { useCallback, useEffect, useState } from "react";
// Data transaksi contoh (16 pesanan) yang dipakai saat belum ada data tersimpan di browser
import { seedTransactions } from "../data/transactions";
// Bentuk data status pesanan dan transaksi (hanya tipe)
import type { StatusPesanan, Transaction } from "../types/transaction";
// Fungsi pembuat kunci tanggal "YYYY-MM-DD" (dipakai untuk nomor transaksi)
import { toDateKey } from "../utils/format";
// Aturan dan pembaruan status pesanan dari order.ts
import { bolehPerbarui, perbaruiPesanan, tambahInfoPesanan } from "../utils/order";

// Versi 2: struktur data pesanan berubah (ada status dan pelacakan)
// Nama "laci" di localStorage tempat transaksi disimpan
const STORAGE_KEY = "nusadigital-transaksi-v2";

// Bentuk data transaksi baru dari checkout: semua isi Transaction KECUALI yang dibuat otomatis oleh hook ini
export type NewTransaction = Omit<Transaction, "id" | "date" | "orderStatus" | "tracking" | "handledBy">;

// Memeriksa apakah sebuah data benar-benar berbentuk Transaction (supaya data rusak di browser tidak dipakai)
function isValid(item: unknown): item is Transaction {
  // Anggap sementara item sebagai Transaction yang isinya boleh kosong
  const t = item as Partial<Transaction> | null;
  // Valid jika ada, id berupa teks, orderStatus berupa teks, dan tracking berupa daftar
  return !!t && typeof t.id === "string" && typeof t.orderStatus === "string" && Array.isArray(t.tracking);
}

// Membaca daftar transaksi dari localStorage; kalau tidak ada, pakai data contoh
function loadTransactions(): Transaction[] {
  // Lindungi dari error pembacaan
  try {
    // Ambil teks yang tersimpan (null jika belum ada)
    const raw = window.localStorage.getItem(STORAGE_KEY);
    // Lanjut hanya jika ada isinya
    if (raw) {
      // Ubah teks JSON menjadi data JavaScript
      const parsed = JSON.parse(raw);
      // Dipakai hanya jika berupa daftar tidak kosong dan SEMUA itemnya valid
      if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(isValid)) return parsed;
    }
  // Jika terjadi error di atas
  } catch {
    // localStorage bisa diblokir (mode privat); pakai data awal saja
  }
  // Cadangan: data contoh bawaan
  return seedTransactions;
}

// Hook utama yang dipakai App.tsx untuk mengelola semua transaksi
export function useTransactions() {
  // transactions = daftar transaksi saat ini; nilai awal dibaca dari localStorage
  const [transactions, setTransactions] = useState<Transaction[]>(loadTransactions);
  // gagalSimpan = true jika penyimpanan ke browser gagal (untuk menampilkan peringatan)
  const [gagalSimpan, setGagalSimpan] = useState(false);

  // Setiap kali daftar transaksi berubah, simpan ke browser
  useEffect(() => {
    // Lindungi dari error penyimpanan
    try {
      // Simpan seluruh daftar sebagai teks JSON
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
      // Berhasil: pastikan tanda gagal dimatikan
      setGagalSimpan(false);
    // Jika gagal menyimpan
    } catch {
      // Penyimpanan browser penuh atau diblokir (foto membuatnya cepat penuh)
      // Nyalakan tanda gagal agar pengguna diberi peringatan
      setGagalSimpan(true);
    }
  // Efek dijalankan ulang hanya saat transactions berubah
  }, [transactions]);

  // Fungsi menambah transaksi baru dari halaman checkout
  const addTransaction = useCallback(
    // Menerima data transaksi baru dan mengembalikan transaksi lengkap
    (data: NewTransaction): Transaction => {
      // Waktu saat ini
      const now = new Date();
      // Waktu saat ini dalam teks ISO
      const iso = now.toISOString();
      // Awalan nomor, contoh "TRX-20261206" (tanda "-" pada tanggal dibuang)
      const prefix = `TRX-${toDateKey(now).replace(/-/g, "")}`;
      // Nomor urut hari ini = jumlah transaksi berawalan sama + 1
      const urutan = transactions.filter((t) => t.id.startsWith(prefix)).length + 1;
      // Menyusun transaksi lengkap
      const transaction: Transaction = {
        // Salin data dari checkout (barang, total, metode, dll)
        ...data,
        // Nomor transaksi, contoh "TRX-20261206-001" (padStart membuat urutan 3 digit)
        id: `${prefix}-${String(urutan).padStart(3, "0")}`,
        // Tanggal dan jam pesanan dibuat
        date: iso,
        // Belum ada admin yang memproses
        handledBy: "",
        // Status awal semua pesanan baru
        orderStatus: "Menunggu Konfirmasi",
        // Riwayat pelacakan dimulai dengan satu catatan awal
        tracking: [
          // Catatan awal: status, waktu, dan pesan otomatis
          { status: "Menunggu Konfirmasi", at: iso, note: "Pembayaran berhasil. Menunggu konfirmasi admin." },
        ],
      };
      // Taruh transaksi baru di paling depan daftar (yang terbaru tampil di atas)
      setTransactions((current) => [transaction, ...current]);
      // Kembalikan transaksi agar halaman sukses/struk bisa menampilkannya
      return transaction;
    },
    // Fungsi dibuat ulang jika daftar transactions berubah (karena dipakai untuk menghitung nomor urut)
    [transactions],
  );

  /** Admin memperbarui status pesanan, memberi info, dan melampirkan foto bukti */
  // Fungsi mengubah status satu pesanan
  const updateOrder = useCallback((id: string, status: StatusPesanan, note: string, admin: string, foto?: string) => {
    // Buat daftar baru dari daftar lama
    setTransactions((current) =>
      // map memeriksa setiap transaksi satu per satu
      current.map((t) =>
        // Jika ini pesanan yang dimaksud DAN perpindahan statusnya diizinkan (foto wajib terpenuhi)
        t.id === id && bolehPerbarui(t.orderStatus, status, foto)
          // maka perbarui statusnya
          ? perbaruiPesanan(t, status, admin, note, "Admin", foto)
          // selain itu biarkan apa adanya
          : t,
      ),
    );
  // Daftar kosong = fungsi dibuat sekali saja
  }, []);

  /** Admin menambah info perjalanan pesanan (tanpa mengubah status) */
  // Fungsi menambah catatan pelacakan tanpa mengubah status
  const addInfo = useCallback((id: string, note: string, admin: string) => {
    // Untuk pesanan yang cocok dengan id, tambahkan catatan; yang lain dibiarkan
    setTransactions((current) => current.map((t) => (t.id === id ? tambahInfoPesanan(t, admin, note, "Admin") : t)));
  // Fungsi dibuat sekali saja
  }, []);

  // Mengembalikan data dan fungsi-fungsinya agar bisa dipakai komponen lain
  return { transactions, addTransaction, updateOrder, addInfo, gagalSimpan };
}
