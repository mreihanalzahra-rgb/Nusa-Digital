import { ShoppingCart, Monitor, User, LogOut } from "lucide-react";
import type { AuthUser } from "../App";

interface HeaderProps {
  cartItemCount: number;
  /** Jumlah pesanan baru yang menunggu konfirmasi (khusus admin) */
  pendingOrders: number;
  onCartClick: () => void;
  onLogoClick: () => void;
  onAccountClick: () => void;
  onLogout: () => void;
  onLoginClick: () => void;
  onRegisterClick: () => void;
  /** Kosong jika pengunjung belum masuk */
  currentUser: AuthUser | null;
  onNavigate: (destination: string) => void;
}

export function Header({
  cartItemCount,
  pendingOrders,
  onCartClick,
  onLogoClick,
  onAccountClick,
  onLogout,
  onLoginClick,
  onRegisterClick,
  currentUser,
  onNavigate,
}: HeaderProps) {
  const menus =
    currentUser?.role === "Admin"
      ? [
          { label: "Dasbor", destination: "admin-overview" },
          { label: "Kelola Produk", destination: "admin-products" },
          { label: "Pesanan Masuk", destination: "admin-orders", badge: pendingOrders },
          { label: "Laporan", destination: "admin-reports" },
        ]
      : [
          { label: "Beranda", destination: "home" },
          { label: "Produk", destination: "products" },
          { label: "Kategori", destination: "categories" },
          { label: "Riwayat Pembelian", destination: "history" },
        ];

  const badge = (count?: number) =>
    count ? (
      <span className="ml-1.5 rounded-full bg-yellow-500 px-1.5 py-0.5 text-[10px] text-black">{count}</span>
    ) : null;

  return (
    <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button onClick={onLogoClick} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Monitor className="w-8 h-8 text-blue-500" />
            <span className="hidden text-white sm:inline">Nusa Digital</span>
          </button>

          <nav className="hidden items-center gap-5 md:flex">
            {menus.map((menu) => (
              <button
                key={`${menu.label}-${menu.destination}`}
                onClick={() => onNavigate(menu.destination)}
                className="text-sm text-gray-300 transition-colors hover:text-blue-500"
              >
                {menu.label}
                {badge("badge" in menu ? menu.badge : undefined)}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {currentUser ? (
              <button
                onClick={onAccountClick}
                className="flex items-center gap-2 rounded-lg border border-gray-800 bg-gray-950 px-2 py-1.5 text-left transition-colors hover:border-blue-500/50 hover:bg-gray-800"
                aria-label="Buka akun"
              >
                <User className="w-6 h-6 text-gray-300" />
                <span className="block">
                  <span className="block max-w-24 truncate text-xs text-white sm:max-w-32">{currentUser.name}</span>
                  <span className="block text-[10px] uppercase tracking-wider text-blue-400">{currentUser.role}</span>
                </span>
              </button>
            ) : (
              <>
                <button
                  onClick={onLoginClick}
                  className="rounded-lg border border-gray-700 px-3 py-1.5 text-sm text-gray-200 transition-colors hover:border-blue-500 hover:text-white"
                >
                  Masuk
                </button>
                <button
                  onClick={onRegisterClick}
                  className="hidden rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-blue-700 sm:block"
                >
                  Daftar
                </button>
              </>
            )}

            {(!currentUser || currentUser.role === "Pelanggan") && (
              <button
                onClick={onCartClick}
                className="relative p-2 hover:bg-gray-800 rounded-lg transition-colors"
                aria-label="Buka keranjang"
              >
                <ShoppingCart className="w-6 h-6 text-gray-300" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </button>
            )}

            {currentUser && (
              <button
                onClick={onLogout}
                className="flex items-center gap-2 rounded-lg p-2 text-gray-300 transition-colors hover:bg-red-950 hover:text-red-400"
                aria-label="Keluar"
                title="Keluar"
              >
                <LogOut className="h-5 w-5" />
                <span className="hidden lg:inline text-sm">Keluar</span>
              </button>
            )}
          </div>
        </div>
        <nav className="flex gap-2 overflow-x-auto border-t border-gray-800 py-2 md:hidden">
          {menus.map((menu) => (
            <button
              key={`mobile-${menu.label}-${menu.destination}`}
              onClick={() => onNavigate(menu.destination)}
              className="whitespace-nowrap rounded-lg bg-gray-950 px-3 py-2 text-xs text-gray-300 transition hover:bg-blue-950 hover:text-blue-400"
            >
              {menu.label}
              {badge("badge" in menu ? menu.badge : undefined)}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
