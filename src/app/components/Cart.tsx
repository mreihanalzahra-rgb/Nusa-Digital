import { Plus, Minus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { CartItem } from "../types/product";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { formatRupiah } from "../utils/format";
import { hitungRincian } from "../utils/transaction";

interface CartProps {
  cartItems: CartItem[];
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onContinueShopping: () => void;
  onProceedToCheckout: () => void;
}

export function Cart({ cartItems, onUpdateQuantity, onRemoveItem, onContinueShopping, onProceedToCheckout }: CartProps) {
  const { subtotal, tax, shipping, total } = hitungRincian(
    cartItems.map((item) => ({ price: item.product.price, quantity: item.quantity })),
    { kirim: true },
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={onContinueShopping}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Lanjut Belanja
      </button>

      <h1 className="text-white mb-8">Keranjang Belanja</h1>

      {cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-gray-900 rounded-lg border border-gray-800">
          <ShoppingBag className="w-16 h-16 text-gray-600 mb-4" />
          <p className="text-gray-400 mb-6">Keranjang Anda masih kosong</p>
          <button
            onClick={onContinueShopping}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Mulai Belanja
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map(item => (
              <div key={item.product.id} className="flex gap-4 bg-gray-900 p-4 rounded-lg border border-gray-800">
                <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-800 flex-shrink-0">
                  <ImageWithFallback
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white mb-1">{item.product.name}</div>
                  <div className="text-sm text-gray-400 mb-2">{item.product.category}</div>
                  <div className="text-blue-500 mb-3">{formatRupiah(item.product.price)}</div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-gray-800 rounded-lg p-1">
                      <button
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                        className="p-1 hover:bg-gray-700 rounded transition-colors text-gray-300"
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center text-white">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                        className="p-1 hover:bg-gray-700 rounded transition-colors text-gray-300"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      onClick={() => onRemoveItem(item.product.id)}
                      className="p-2 hover:bg-red-900/20 rounded transition-colors text-red-500 ml-auto"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="text-white">
                  {formatRupiah(item.product.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 sticky top-24">
              <h2 className="text-white mb-6">Ringkasan Pesanan</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal</span>
                  <span>{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Ongkos kirim</span>
                  <span>{shipping === 0 ? "Gratis" : formatRupiah(shipping)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>PPN (10%)</span>
                  <span>{formatRupiah(tax)}</span>
                </div>
                <div className="border-t border-gray-800 pt-3 flex justify-between text-white">
                  <span>Total</span>
                  <span className="text-blue-500">{formatRupiah(total)}</span>
                </div>
              </div>

              <button
                onClick={onProceedToCheckout}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors mb-3"
              >
                Lanjut ke Pembayaran
              </button>
              
              <button
                onClick={onContinueShopping}
                className="w-full bg-gray-800 text-gray-300 py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Lanjut Belanja
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
