import { ArrowLeft, Star, ShoppingCart, Check, Zap } from "lucide-react";
import { Product } from "../types/product";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { formatRupiah } from "../utils/format";

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

export function ProductDetail({ product, onBack, onAddToCart, onBuyNow }: ProductDetailProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Kembali ke Produk
      </button>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="aspect-square rounded-lg overflow-hidden bg-gray-900 border border-gray-800">
          <ImageWithFallback
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div>
          <div className="text-sm text-gray-400 mb-2">{product.category}</div>
          <h1 className="text-white mb-4">{product.name}</h1>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    i < Math.floor(product.rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-700"
                  }`}
                />
              ))}
            </div>
            <span className="text-gray-300">{product.rating} dari 5</span>
            <span className="text-gray-500">({product.reviews} ulasan)</span>
          </div>

          <div className="mb-6">
            <span className="text-blue-500">{formatRupiah(product.price)}</span>
          </div>

          <div className="mb-6">
            <p className="text-gray-300">{product.description}</p>
          </div>

          {product.features && product.features.length > 0 && (
            <div className="mb-6">
              <h3 className="text-white mb-3">Fitur Utama</h3>
              <ul className="space-y-2">
                {product.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center gap-4">
            <button
              onClick={() => onBuyNow(product)}
              disabled={!product.inStock}
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white py-3 rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 flex items-center justify-center gap-2 disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-500 disabled:shadow-none"
            >
              <Zap className="w-5 h-5" />
              {product.inStock ? "Beli Sekarang" : "Stok Habis"}
            </button>
            <button
              onClick={() => onAddToCart(product)}
              disabled={!product.inStock}
              className="flex-1 bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 border border-gray-700 disabled:bg-gray-900 disabled:cursor-not-allowed disabled:text-gray-500"
            >
              <ShoppingCart className="w-5 h-5" />
              Tambah ke Keranjang
            </button>
          </div>

          {product.inStock && (
            <div className="mt-4 flex items-center gap-2 text-green-500">
              <Check className="w-5 h-5" />
              <span>Tersedia — dikirim dalam 2–3 hari kerja</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
