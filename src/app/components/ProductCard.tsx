import { Star, ShoppingCart, Eye } from "lucide-react";
import { Product } from "../types/product";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { formatRupiah } from "../utils/format";

interface ProductCardProps {
  product: Product;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onProductClick, onAddToCart }: ProductCardProps) {
  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden hover:shadow-lg hover:shadow-blue-500/20 transition-all group">
      <button
        onClick={() => onProductClick(product)}
        className="w-full text-left"
      >
        <div className="aspect-square overflow-hidden bg-gray-800 relative">
          <ImageWithFallback
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Lihat Cepat
            </div>
          </div>
        </div>
        <div className="p-4">
          <div className="text-sm text-gray-400 mb-1">{product.category}</div>
          <div className="text-white mb-2 line-clamp-2">{product.name}</div>
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm text-gray-300">{product.rating}</span>
            </div>
            <span className="text-sm text-gray-400">({product.reviews})</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-blue-500">{formatRupiah(product.price)}</span>
            {!product.inStock && (
              <span className="text-xs text-red-500">Stok Habis</span>
            )}
          </div>
        </div>
      </button>
      <div className="px-4 pb-4 flex gap-2">
        <button
          onClick={() => onProductClick(product)}
          className="flex-1 bg-gray-800 text-white py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 border border-gray-700"
        >
          <Eye className="w-4 h-4" />
          Lihat Detail
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product);
          }}
          disabled={!product.inStock}
          className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-500"
        >
          <ShoppingCart className="w-4 h-4" />
          Tambah
        </button>
      </div>
    </div>
  );
}
