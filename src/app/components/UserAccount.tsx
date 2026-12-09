import { User, Package, MapPin, CreditCard, Settings, LogOut, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Profile } from "./account/Profile";
import { Addresses } from "./account/Addresses";
import { PaymentMethods } from "./account/PaymentMethods";
import { Settings as SettingsPage } from "./account/Settings";
import { formatRupiah, formatTanggalIndonesia } from "../utils/format";
import type { Transaction } from "../types/transaction";
import { jumlahProduk, urutkanTerbaru } from "../utils/transaction";

interface UserAccountProps {
  onBack: () => void;
  onLogout: () => void;
  isLoggedIn: boolean;
  userEmail?: string;
  /** Transaksi milik pengguna yang sedang masuk */
  transactions?: Transaction[];
}

interface Order {
  id: string;
  date: string;
  total: number;
  status: "delivered" | "shipped" | "processing";
  items: number;
}

type AccountSection = "orders" | "profile" | "addresses" | "payment" | "settings";

export function UserAccount({ onBack, onLogout, isLoggedIn, userEmail = "user@example.com", transactions = [] }: UserAccountProps) {
  const orders: Order[] = urutkanTerbaru(transactions)
    .filter((t) => t.status === "Berhasil")
    .map((t) => ({
      id: t.id,
      date: t.date,
      total: t.total,
      status: (t.orderStatus === "Diterima" ? "delivered" : t.orderStatus === "Dikirim" ? "shipped" : "processing") as Order["status"],
      items: jumlahProduk(t),
    }));
  const [activeSection, setActiveSection] = useState<AccountSection>("orders");

  if (!isLoggedIn) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-white mb-2">Silakan Masuk</h2>
          <p className="text-gray-400 mb-6">Anda perlu masuk untuk melihat akun</p>
          <button
            onClick={onBack}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "delivered":
        return "text-green-500";
      case "shipped":
        return "text-blue-500";
      case "processing":
        return "text-yellow-500";
      default:
        return "text-gray-500";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-white mb-2">Akun Saya</h1>
        <p className="text-gray-400">{userEmail}</p>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="md:col-span-1">
          <nav className="space-y-2">
            <button
              onClick={() => setActiveSection("orders")}
              className={`w-full flex items-center gap-3 px-4 py-3 bg-gray-900 border rounded-lg transition-colors ${
                activeSection === "orders"
                  ? "border-blue-500 text-white"
                  : "border-gray-800 text-gray-400 hover:text-white hover:border-gray-700"
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
              Pesanan
            </button>
            <button
              onClick={() => setActiveSection("profile")}
              className={`w-full flex items-center gap-3 px-4 py-3 bg-gray-900 border rounded-lg transition-colors ${
                activeSection === "profile"
                  ? "border-blue-500 text-white"
                  : "border-gray-800 text-gray-400 hover:text-white hover:border-gray-700"
              }`}
            >
              <User className="w-5 h-5" />
              Profil
            </button>
            <button
              onClick={() => setActiveSection("addresses")}
              className={`w-full flex items-center gap-3 px-4 py-3 bg-gray-900 border rounded-lg transition-colors ${
                activeSection === "addresses"
                  ? "border-blue-500 text-white"
                  : "border-gray-800 text-gray-400 hover:text-white hover:border-gray-700"
              }`}
            >
              <MapPin className="w-5 h-5" />
              Alamat
            </button>
            <button
              onClick={() => setActiveSection("payment")}
              className={`w-full flex items-center gap-3 px-4 py-3 bg-gray-900 border rounded-lg transition-colors ${
                activeSection === "payment"
                  ? "border-blue-500 text-white"
                  : "border-gray-800 text-gray-400 hover:text-white hover:border-gray-700"
              }`}
            >
              <CreditCard className="w-5 h-5" />
              Metode Pembayaran
            </button>
            <button
              onClick={() => setActiveSection("settings")}
              className={`w-full flex items-center gap-3 px-4 py-3 bg-gray-900 border rounded-lg transition-colors ${
                activeSection === "settings"
                  ? "border-blue-500 text-white"
                  : "border-gray-800 text-gray-400 hover:text-white hover:border-gray-700"
              }`}
            >
              <Settings className="w-5 h-5" />
              Pengaturan
            </button>
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 bg-gray-900 border border-gray-800 rounded-lg text-red-400 hover:text-red-300 hover:border-red-900 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Keluar
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="md:col-span-3">
          {/* Orders Section */}
          {activeSection === "orders" && (
            <>
              <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
                <h2 className="text-white mb-6">Pesanan Terbaru</h2>

                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="text-white mb-1">Pesanan {order.id}</h3>
                          <p className="text-sm text-gray-400">{formatTanggalIndonesia(order.date)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-blue-500">{formatRupiah(order.total)}</p>
                          <p className={`text-sm ${getStatusColor(order.status)} capitalize`}>
                            {order.status === "delivered" ? "Diterima" : order.status === "shipped" ? "Dikirim" : "Diproses (menunggu konfirmasi atau dikemas)"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-400">
                          {order.items} produk
                        </p>
                        <button className="text-sm text-blue-500 hover:text-blue-400 transition-colors">
                          Lihat Detail
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {orders.length === 0 && (
                  <div className="text-center py-12">
                    <Package className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                    <p className="text-gray-400 mb-4">Belum ada pesanan</p>
                    <button
                      onClick={onBack}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Mulai Belanja
                    </button>
                  </div>
                )}
              </div>

              {/* Account Stats */}
              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 text-center">
                  <p className="text-gray-400 text-sm mb-1">Total Pesanan</p>
                  <p className="text-white">{orders.length}</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 text-center">
                  <p className="text-gray-400 text-sm mb-1">Total Belanja</p>
                  <p className="text-blue-500">
                    {formatRupiah(orders.reduce((sum, order) => sum + order.total, 0))}
                  </p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 text-center">
                  <p className="text-gray-400 text-sm mb-1">Anggota Sejak</p>
                  <p className="text-white">Oktober 2024</p>
                </div>
              </div>
            </>
          )}

          {/* Profile Section */}
          {activeSection === "profile" && <Profile userEmail={userEmail} />}

          {/* Addresses Section */}
          {activeSection === "addresses" && <Addresses />}

          {/* Payment Methods Section */}
          {activeSection === "payment" && <PaymentMethods />}

          {/* Settings Section */}
          {activeSection === "settings" && <SettingsPage />}
        </div>
      </div>
    </div>
  );
}
