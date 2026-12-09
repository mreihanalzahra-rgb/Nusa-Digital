import { Monitor, Facebook, Twitter, Instagram, Youtube, Shield } from "lucide-react";

interface FooterProps {
  onAdminClick?: () => void;
}

export function Footer({ onAdminClick }: FooterProps) {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Monitor className="w-6 h-6 text-blue-500" />
              <span className="text-white">Nusa Digital</span>
            </div>
            <p className="text-sm text-gray-400">
              Destinasi lengkap untuk aksesori dan periferal komputer premium.
            </p>
          </div>

          <div>
            <h3 className="text-white mb-4">Belanja</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Semua Produk</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Produk Terbaru</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Paling Laris</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Promo</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white mb-4">Bantuan</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Hubungi Kami</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Informasi Pengiriman</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Pengembalian</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Tanya Jawab</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white mb-4">Ikuti Kami</h3>
            <div className="flex gap-4 mb-4">
              <a href="#" className="hover:text-white transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-white transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-white transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-white transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
            {onAdminClick && (
              <button
                onClick={onAdminClick}
                className="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-400 transition-colors"
              >
                <Shield className="w-4 h-4" />
                Akses Admin
              </button>
            )}
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center text-gray-400">
          <p>&copy; 2026 Nusa Digital. Hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  );
}
