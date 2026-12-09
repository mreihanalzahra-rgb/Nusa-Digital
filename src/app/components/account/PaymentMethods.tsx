import { useState } from "react";
import { CreditCard, Plus, Edit, Trash2, Check } from "lucide-react";

interface PaymentMethod {
  id: number;
  type: "visa" | "mastercard" | "amex" | "discover";
  last4: string;
  expiryMonth: string;
  expiryYear: string;
  cardholderName: string;
  isDefault: boolean;
}

const mockPaymentMethods: PaymentMethod[] = [
  {
    id: 1,
    type: "visa",
    last4: "4242",
    expiryMonth: "12",
    expiryYear: "2025",
    cardholderName: "Budi Santoso",
    isDefault: true
  },
  {
    id: 2,
    type: "mastercard",
    last4: "5555",
    expiryMonth: "09",
    expiryYear: "2026",
    cardholderName: "Budi Santoso",
    isDefault: false
  }
];

export function PaymentMethods() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(mockPaymentMethods);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: "",
    cardholderName: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: ""
  });

  const getCardIcon = (type: PaymentMethod["type"]) => {
    const icons = {
      visa: "💳",
      mastercard: "💳",
      amex: "💳",
      discover: "💳"
    };
    return icons[type];
  };

  const getCardType = (cardNumber: string): PaymentMethod["type"] => {
    const firstDigit = cardNumber[0];
    if (firstDigit === "4") return "visa";
    if (firstDigit === "5") return "mastercard";
    if (firstDigit === "3") return "amex";
    return "discover";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPaymentMethod: PaymentMethod = {
      id: Date.now(),
      type: getCardType(formData.cardNumber),
      last4: formData.cardNumber.slice(-4),
      expiryMonth: formData.expiryMonth,
      expiryYear: formData.expiryYear,
      cardholderName: formData.cardholderName,
      isDefault: paymentMethods.length === 0
    };
    setPaymentMethods([...paymentMethods, newPaymentMethod]);
    setIsAdding(false);
    setFormData({
      cardNumber: "",
      cardholderName: "",
      expiryMonth: "",
      expiryYear: "",
      cvv: ""
    });
  };

  const handleDelete = (id: number) => {
    setPaymentMethods(paymentMethods.filter(pm => pm.id !== id));
  };

  const handleSetDefault = (id: number) => {
    setPaymentMethods(paymentMethods.map(pm => ({
      ...pm,
      isDefault: pm.id === id
    })));
  };

  const cancelForm = () => {
    setIsAdding(false);
    setFormData({
      cardNumber: "",
      cardholderName: "",
      expiryMonth: "",
      expiryYear: "",
      cvv: ""
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-white">Metode Pembayaran</h2>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Tambah Kartu
          </button>
        )}
      </div>

      {/* Add Card Form */}
      {isAdding && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h3 className="text-white mb-4">Tambah Kartu Baru</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Nomor Kartu</label>
              <input
                type="text"
                required
                value={formData.cardNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  if (value.length <= 16) {
                    setFormData({ ...formData, cardNumber: value });
                  }
                }}
                placeholder="1234 5678 9012 3456"
                maxLength={16}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Nama Pemilik Kartu</label>
              <input
                type="text"
                required
                value={formData.cardholderName}
                onChange={(e) => setFormData({ ...formData, cardholderName: e.target.value })}
                placeholder="Budi Santoso"
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Bulan</label>
                <select
                  required
                  value={formData.expiryMonth}
                  onChange={(e) => setFormData({ ...formData, expiryMonth: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">MM</option>
                  {Array.from({ length: 12 }, (_, i) => {
                    const month = String(i + 1).padStart(2, '0');
                    return <option key={month} value={month}>{month}</option>;
                  })}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Tahun</label>
                <select
                  required
                  value={formData.expiryYear}
                  onChange={(e) => setFormData({ ...formData, expiryYear: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">YYYY</option>
                  {Array.from({ length: 10 }, (_, i) => {
                    const year = String(2024 + i);
                    return <option key={year} value={year}>{year}</option>;
                  })}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">CVV</label>
                <input
                  type="text"
                  required
                  value={formData.cvv}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    if (value.length <= 4) {
                      setFormData({ ...formData, cvv: value });
                    }
                  }}
                  placeholder="123"
                  maxLength={4}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Tambah Kartu
              </button>
              <button
                type="button"
                onClick={cancelForm}
                className="flex-1 bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors border border-gray-700"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payment Methods List */}
      <div className="grid gap-4">
        {paymentMethods.map((method) => (
          <div
            key={method.id}
            className="bg-gray-900 border border-gray-800 rounded-lg p-6 hover:border-gray-700 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-500 rounded-lg flex items-center justify-center text-2xl">
                  {getCardIcon(method.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-white capitalize">{method.type} •••• {method.last4}</h3>
                    {method.isDefault && (
                      <span className="px-2 py-1 bg-blue-500/20 text-blue-500 text-xs rounded">
                        Utama
                      </span>
                    )}
                  </div>
                  <p className="text-gray-400">{method.cardholderName}</p>
                  <p className="text-gray-500 text-sm">
                    Berlaku hingga {method.expiryMonth}/{method.expiryYear}
                  </p>
                  {!method.isDefault && (
                    <button
                      onClick={() => handleSetDefault(method.id)}
                      className="mt-2 text-sm text-blue-500 hover:text-blue-400 transition-colors flex items-center gap-1"
                    >
                      <Check className="w-4 h-4" />
                      Jadikan Utama
                    </button>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleDelete(method.id)}
                  className="p-2 hover:bg-gray-800 rounded transition-colors text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {paymentMethods.length === 0 && !isAdding && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-12 text-center">
          <CreditCard className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">Belum ada metode pembayaran tersimpan</p>
          <button
            onClick={() => setIsAdding(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Tambah Kartu Pertama
          </button>
        </div>
      )}

      {/* Security Notice */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
        <p className="text-sm text-blue-400">
          <span className="font-medium">🔒 Aman:</span> Informasi pembayaran Anda dienkripsi dan disimpan dengan aman. Kami tidak pernah membagikan detail kartu Anda.
        </p>
      </div>
    </div>
  );
}
