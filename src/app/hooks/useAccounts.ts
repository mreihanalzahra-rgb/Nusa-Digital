// Mengimpor "hook" React: useState (menyimpan data), useEffect (menjalankan aksi saat data berubah), useCallback (mengingat fungsi)
import { useCallback, useEffect, useState } from "react";

// Bentuk data satu akun pelanggan yang mendaftar
export interface RegisteredAccount {
  // Nama pengguna untuk login
  username: string;
  // Kata sandi (disimpan apa adanya di browser)
  password: string;
  // Nama lengkap yang ditampilkan di web
  name: string;
}

// Nama "laci" di localStorage browser tempat daftar akun disimpan
const STORAGE_KEY = "nusadigital-akun-v1";

// Membaca daftar akun yang tersimpan di browser
function loadAccounts(): RegisteredAccount[] {
  // try/catch: kalau ada error (misalnya localStorage diblokir), web tidak ikut rusak
  try {
    // Ambil teks yang tersimpan di localStorage (bernilai null jika belum ada)
    const raw = window.localStorage.getItem(STORAGE_KEY);
    // Hanya lanjut kalau ada isinya
    if (raw) {
      // Ubah teks JSON menjadi data JavaScript
      const parsed = JSON.parse(raw);
      // Pastikan hasilnya berupa daftar (array), baru dipakai
      if (Array.isArray(parsed)) return parsed as RegisteredAccount[];
    }
  // Blok ini jalan jika terjadi error di atas
  } catch {
    // localStorage bisa diblokir; mulai dari daftar kosong
  }
  // Jika belum ada data atau terjadi error, mulai dengan daftar kosong
  return [];
}

/** Akun pelanggan yang mendaftar lewat halaman depan (disimpan di browser) */
// Hook yang dipakai App.tsx untuk membaca dan menambah akun
export function useAccounts() {
  // accounts = daftar akun saat ini; setAccounts = fungsi untuk mengubahnya; nilai awal dibaca dari localStorage
  const [accounts, setAccounts] = useState<RegisteredAccount[]>(loadAccounts);

  // Setiap kali "accounts" berubah, jalankan penyimpanan ke browser
  useEffect(() => {
    // Lindungi dari error saat menyimpan
    try {
      // Simpan daftar akun sebagai teks JSON di localStorage
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    // Jika gagal menyimpan (penyimpanan penuh/diblokir)
    } catch {
      // abaikan
    }
  // Daftar [accounts] artinya efek ini dijalankan ulang hanya ketika accounts berubah
  }, [accounts]);

  // Fungsi menambah akun baru; useCallback menjaga fungsi tetap sama antar tampilan ulang
  const addAccount = useCallback((account: RegisteredAccount) => {
    // Membuat daftar baru = semua akun lama + akun baru di akhir
    setAccounts((current) => [...current, account]);
  // Daftar kosong [] = fungsi dibuat sekali saja
  }, []);

  // Mengembalikan daftar akun dan fungsi penambah agar bisa dipakai komponen lain
  return { accounts, addAccount };
}
