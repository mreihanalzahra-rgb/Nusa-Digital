// defineConfig membantu penulisan konfigurasi Vite (ada saran kode), loadEnv membaca isi file .env
import { defineConfig, loadEnv } from 'vite'
// Modul bawaan Node.js untuk menyusun alamat folder/file dengan benar di semua sistem operasi
import path from 'path'
// Plugin Tailwind CSS agar class seperti "bg-blue-500" bisa dipakai di komponen
import tailwindcss from '@tailwindcss/vite'
// Plugin agar Vite mengerti kode React (JSX/TSX)
import react from '@vitejs/plugin-react'
// Plugin buatan sendiri (server/midtrans.ts) yang membuat endpoint pembayaran Midtrans saat mode pengembangan
import { midtransPlugin } from './server/midtrans'

// Plugin kecil untuk menangani import aset dari Figma, misalnya: import gambar from "figma:asset/logo.png"
function figmaAssetResolver() {
  // Mengembalikan objek plugin Vite
  return {
    // Nama plugin (muncul di pesan error/log Vite)
    name: 'figma-asset-resolver',
    // Fungsi yang dipanggil Vite setiap ada import; "id" adalah teks alamat yang diimpor
    resolveId(id: string) {
      // Hanya proses import yang diawali "figma:asset/"
      if (id.startsWith('figma:asset/')) {
        // Membuang awalan "figma:asset/" sehingga tersisa nama file saja
        const filename = id.replace('figma:asset/', '')
        // Mengarahkan import itu ke file sebenarnya di folder src/assets
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

// Mengekspor konfigurasi utama Vite; "mode" bernilai development atau production
export default defineConfig(({ mode }) => {
  // Membaca semua variabel di file .env (termasuk yang tanpa awalan VITE_)
  const env = loadEnv(mode, process.cwd(), '')

  // Mengembalikan objek konfigurasi
  return {
    // Path relatif agar web bisa jalan di GitHub Pages (https://username.github.io/nama-repo/)
    base: './',
    // Daftar plugin yang dipakai Vite
    plugins: [
      // Plugin penerjemah import "figma:asset/..." (didefinisikan di atas)
      figmaAssetResolver(),
      // The React and Tailwind plugins are both required for Make, even if
      // Tailwind is not being actively used – do not remove them
      // Mengaktifkan dukungan React
      react(),
      // Mengaktifkan dukungan Tailwind CSS
      tailwindcss(),
      // Endpoint /api/midtrans/* (Server Key hanya dibaca di sisi server)
      // Memasang endpoint Midtrans dan menyerahkan isi .env agar Server Key tidak bocor ke browser
      midtransPlugin(env),
    ],
    // Pengaturan cara Vite mencari file yang diimpor
    resolve: {
      // Alias = jalan pintas penulisan alamat import
      alias: {
        // "@/styles/..." menunjuk ke folder src/styles
        '@/styles': path.resolve(__dirname, './src/styles'),
        // "@/..." menunjuk ke folder src/app (jadi tidak perlu menulis "../../../")
        '@': path.resolve(__dirname, './src/app'),
      },
    },
  }
})
