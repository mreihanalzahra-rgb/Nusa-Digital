/** Fungsi sisi browser untuk pembayaran lewat Midtrans Snap */

export interface MidtransConfig {
  configured: boolean;
  clientKey?: string;
  isProduction?: boolean;
  /** Nama variabel .env yang masih kosong */
  missing?: string[];
}

export interface SnapItem {
  id: string;
  name: string;
  /** Harga satuan dalam Rupiah (bilangan bulat) */
  price: number;
  quantity: number;
}

export interface StatusMidtrans {
  orderId: string;
  transactionStatus: string;
  paymentType?: string;
  grossAmount: string;
  fraudStatus?: string;
}

interface SnapCallbacks {
  onSuccess?: (result: unknown) => void;
  onPending?: (result: unknown) => void;
  onError?: (result: unknown) => void;
  onClose?: () => void;
}

declare global {
  interface Window {
    snap?: { pay: (token: string, callbacks: SnapCallbacks) => void; hide: () => void };
  }
}

async function bacaJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function ambilKonfigMidtrans(): Promise<MidtransConfig> {
  try {
    const response = await fetch("/api/midtrans/config");
    const data = await bacaJson(response);
    if (response.ok && data && typeof data.configured === "boolean") return data;
  } catch {
    // server tidak tersedia (misalnya situs statis tanpa backend)
  }
  return { configured: false };
}

export async function buatTokenSnap(payload: {
  orderId: string;
  items: SnapItem[];
  customer: { name: string; phone: string };
  address: string;
}): Promise<{ token: string; grossAmount: number }> {
  const response = await fetch("/api/midtrans/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await bacaJson(response);
  if (!response.ok || !data?.token) {
    throw new Error(data?.error ?? "Gagal membuat pembayaran Midtrans. Pastikan server berjalan.");
  }
  return { token: data.token, grossAmount: data.grossAmount };
}

export async function cekStatusMidtrans(orderId: string): Promise<StatusMidtrans> {
  const response = await fetch(`/api/midtrans/status?orderId=${encodeURIComponent(orderId)}`);
  const data = await bacaJson(response);
  if (!response.ok || !data) {
    throw new Error(data?.error ?? "Gagal memeriksa status pembayaran.");
  }
  return data;
}

/** Memuat snap.js dari Midtrans (sekali saja) */
export function muatSnap(config: MidtransConfig): Promise<void> {
  if (window.snap) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = config.isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";
    script.setAttribute("data-client-key", config.clientKey ?? "");
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Tidak bisa memuat jendela pembayaran Midtrans. Periksa koneksi internet."));
    document.head.appendChild(script);
  });
}

export function pembayaranLunas(status: StatusMidtrans) {
  return (
    status.transactionStatus === "settlement" ||
    (status.transactionStatus === "capture" && (status.fraudStatus ?? "accept") === "accept")
  );
}

export function buatOrderIdMidtrans() {
  return `ND-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

const namaJenis: Record<string, string> = {
  qris: "QRIS",
  gopay: "GoPay",
  shopeepay: "ShopeePay",
  bank_transfer: "Virtual Account",
  echannel: "Mandiri Bill",
  credit_card: "Kartu Kredit",
  cstore: "Minimarket",
  akulaku: "Akulaku",
};

export function labelPembayaran(paymentType?: string) {
  if (!paymentType) return "Online";
  return namaJenis[paymentType] ?? paymentType;
}
