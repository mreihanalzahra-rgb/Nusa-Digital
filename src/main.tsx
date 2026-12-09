// Mengimpor fungsi createRoot dari React untuk "memasang" aplikasi React ke halaman HTML
import { createRoot } from "react-dom/client";
// Mengimpor komponen utama App (induk dari semua tampilan: login, toko, admin, dll)
import App from "./app/App.tsx";
// Mengimpor file CSS global (Tailwind + tema) supaya gaya tampilannya berlaku di seluruh web
import "./styles/index.css";

// Mencari elemen <div id="root"> di index.html (tanda "!" berarti pasti ada), lalu menampilkan <App /> di dalamnya
createRoot(document.getElementById("root")!).render(<App />);
