import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";

/**
 * Server kecil untuk Midtrans Snap.
 * Server Key (rahasia) hanya dibaca di sini, tidak pernah dikirim ke browser.
 */

export interface MidtransServerConfig {
  serverKey?: string;
  clientKey?: string;
  isProduction?: boolean;
  /** Dipakai untuk pengujian; bawaannya fetch bawaan Node */
  fetchImpl?: typeof fetch;
}

interface SnapItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

const ORDER_ID = /^[A-Za-z0-9_-]{5,50}$/;

const alamat = (production: boolean) => ({
  snap: production
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions",
  api: production ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com",
});

function kirimJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function bacaBody(req: IncomingMessage, batas = 100_000): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk: Buffer) => {
      data += chunk;
      if (data.length > batas) {
        reject(new Error("Permintaan terlalu besar."));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error("Format JSON tidak valid."));
      }
    });
    req.on("error", reject);
  });
}

function validasiItems(raw: unknown): SnapItem[] {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 50) {
    throw new Error("Daftar barang tidak valid.");
  }
  return raw.map((item) => {
    const { id, name, price, quantity } = (item ?? {}) as Record<string, unknown>;
    if (
      typeof id !== "string" ||
      typeof name !== "string" ||
      !Number.isInteger(price) ||
      !Number.isInteger(quantity) ||
      (price as number) <= 0 ||
      (price as number) > 1_000_000_000 ||
      (quantity as number) <= 0 ||
      (quantity as number) > 1000
    ) {
      throw new Error("Data barang tidak valid.");
    }
    return {
      id: id.slice(0, 50),
      name: name.slice(0, 50),
      price: price as number,
      quantity: quantity as number,
    };
  });
}

export function createMidtransHandler(config: MidtransServerConfig) {
  const doFetch = config.fetchImpl ?? fetch;
  const url = alamat(!!config.isProduction);
  const kurang = [
    !config.serverKey && "MIDTRANS_SERVER_KEY",
    !config.clientKey && "MIDTRANS_CLIENT_KEY",
  ].filter(Boolean) as string[];
  const configured = kurang.length === 0;
  const auth = config.serverKey
    ? `Basic ${Buffer.from(`${config.serverKey}:`).toString("base64")}`
    : "";

  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = (req.url ?? "").split("?")[0];
    if (!path.startsWith("/api/midtrans/")) return next();

    try {
      if (path === "/api/midtrans/config" && req.method === "GET") {
        return kirimJson(res, 200, {
          configured,
          clientKey: configured ? config.clientKey : undefined,
          isProduction: !!config.isProduction,
          missing: kurang,
        });
      }

      if (!configured) {
        return kirimJson(res, 503, {
          error: `Midtrans belum dikonfigurasi (belum terisi: ${kurang.join(", ")}). Isi file .env, lalu jalankan ulang npm run dev.`,
        });
      }

      if (path === "/api/midtrans/token") {
        if (req.method !== "POST") return kirimJson(res, 405, { error: "Gunakan metode POST." });
        const body = (await bacaBody(req)) as Record<string, any>;

        if (typeof body.orderId !== "string" || !ORDER_ID.test(body.orderId)) {
          return kirimJson(res, 400, { error: "Order ID tidak valid." });
        }
        const items = validasiItems(body.items);
        const gross = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const nama = String(body.customer?.name ?? "Pelanggan").slice(0, 50);
        const telepon = String(body.customer?.phone ?? "").slice(0, 19);
        const alamatKirim = String(body.address ?? "").slice(0, 200);

        const payload = {
          transaction_details: { order_id: body.orderId, gross_amount: gross },
          item_details: items,
          customer_details: {
            first_name: nama,
            phone: telepon || undefined,
            shipping_address: { first_name: nama, phone: telepon || undefined, address: alamatKirim },
          },
          credit_card: { secure: true },
        };

        const r = await doFetch(url.snap, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: auth },
          body: JSON.stringify(payload),
        });
        const data = (await r.json().catch(() => null)) as Record<string, any> | null;

        if (!r.ok || !data?.token) {
          const pesan = Array.isArray(data?.error_messages)
            ? data.error_messages.join(", ")
            : `Midtrans menolak permintaan (kode ${r.status}).`;
          return kirimJson(res, 502, { error: pesan });
        }
        return kirimJson(res, 200, { token: data.token, redirectUrl: data.redirect_url, grossAmount: gross });
      }

      if (path === "/api/midtrans/status") {
        if (req.method !== "GET") return kirimJson(res, 405, { error: "Gunakan metode GET." });
        const orderId = new URL(req.url ?? "", "http://localhost").searchParams.get("orderId") ?? "";
        if (!ORDER_ID.test(orderId)) return kirimJson(res, 400, { error: "Order ID tidak valid." });

        const r = await doFetch(`${url.api}/v2/${encodeURIComponent(orderId)}/status`, {
          headers: { Accept: "application/json", Authorization: auth },
        });
        const data = (await r.json().catch(() => null)) as Record<string, any> | null;

        if (!data || data.status_code === "404" || r.status === 404) {
          return kirimJson(res, 404, { error: "Transaksi belum tercatat di Midtrans." });
        }
        if (data.status_code === "401" || r.status === 401) {
          return kirimJson(res, 502, { error: "Kunci Midtrans ditolak. Periksa Server Key di file .env." });
        }
        return kirimJson(res, 200, {
          orderId: data.order_id,
          transactionStatus: data.transaction_status,
          paymentType: data.payment_type,
          grossAmount: data.gross_amount,
          fraudStatus: data.fraud_status,
          statusCode: data.status_code,
        });
      }

      return kirimJson(res, 404, { error: "Endpoint tidak ditemukan." });
    } catch (error) {
      return kirimJson(res, 400, { error: error instanceof Error ? error.message : "Terjadi kesalahan." });
    }
  };
}

/** Plugin Vite: endpoint /api/midtrans/* aktif saat `npm run dev` dan `npm run preview` */
export function midtransPlugin(env: Record<string, string | undefined>): Plugin {
  // Nilai kosong atau contoh dari .env.example dianggap belum diisi
  const bersih = (nilai?: string) => {
    const hasil = nilai?.trim();
    return hasil && !hasil.includes("ISI_DI_SINI") ? hasil : undefined;
  };
  const handler = createMidtransHandler({
    serverKey: bersih(env.MIDTRANS_SERVER_KEY),
    clientKey: bersih(env.MIDTRANS_CLIENT_KEY),
    isProduction: env.MIDTRANS_IS_PRODUCTION === "true",
  });
  return {
    name: "midtrans-api",
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}
