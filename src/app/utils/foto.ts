const MAKS_SISI = 900;
const MAKS_UKURAN_ASLI = 15 * 1024 * 1024;

/**
 * Memperkecil foto agar muat di penyimpanan browser.
 * Hasilnya JPEG berukuran sekitar 50-150 KB.
 */
export async function kompresFoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File harus berupa gambar (JPG atau PNG).");
  }
  if (file.size > MAKS_UKURAN_ASLI) {
    throw new Error("Ukuran foto terlalu besar (maksimal 15 MB).");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Foto gagal dibaca. Coba pilih foto lain."));
    reader.readAsDataURL(file);
  });

  const gambar = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Foto tidak bisa dibuka. Coba format JPG atau PNG."));
    img.src = dataUrl;
  });

  const skala = Math.min(1, MAKS_SISI / Math.max(gambar.width, gambar.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(gambar.width * skala));
  canvas.height = Math.max(1, Math.round(gambar.height * skala));

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Browser tidak mendukung pemrosesan foto.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(gambar, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL("image/jpeg", 0.7);
}
