import { useState } from "react";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingBag, 
  Users, 
  TrendingUp,
  DollarSign,
  Eye,
  Edit,
  Trash2,
  Plus,
  Search,
  Filter
} from "lucide-react";
import { Product } from "../types/product";
import type { StatusPesanan, Transaction } from "../types/transaction";
import { formatRupiah, formatTanggalIndonesia, toDateKey } from "../utils/format";
import { jumlahProduk, urutkanTerbaru } from "../utils/transaction";
import { warnaStatusPesanan } from "../utils/order";
import { FinancialReport } from "./FinancialReport";
import { TransactionHistory } from "./TransactionHistory";

interface AdminDashboardProps {
  products: Product[];
  transactions: Transaction[];
  onUpdateOrder: (id: string, status: StatusPesanan, note: string, foto?: string) => void;
  onAddInfo: (id: string, note: string) => void;
  onBack: () => void;
  activeTab: "overview" | "products" | "orders" | "customers" | "reports";
  onTabChange: (tab: "overview" | "products" | "orders" | "customers" | "reports") => void;
  onProductsChange: (products: Product[]) => void;
}

export function AdminDashboard({
  products,
  transactions,
  onUpdateOrder,
  onAddInfo,
  onBack,
  activeTab,
  onTabChange,
  onProductsChange,
}: AdminDashboardProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const berhasil = transactions.filter((t) => t.status === "Berhasil");
  const pesananBaru = transactions.filter((t) => t.orderStatus === "Menunggu Konfirmasi").length;
  const totalRevenue = berhasil.reduce((sum, t) => sum + t.total, 0);
  const totalCustomers = new Set(
    transactions.filter((t) => t.customerUsername).map((t) => t.customerUsername),
  ).size;
  const recentOrders = urutkanTerbaru(transactions).slice(0, 5);
  const bulanIni = toDateKey(new Date()).slice(0, 7);
  const pendapatanBulanIni = berhasil
    .filter((t) => toDateKey(t.date).slice(0, 7) === bulanIni)
    .reduce((sum, t) => sum + t.total, 0);
  const pajakTerkumpul = berhasil.reduce((sum, t) => sum + t.tax, 0);
  const enamBulan = Array.from({ length: 6 }, (_, index) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (5 - index));
    const key = toDateKey(d).slice(0, 7);
    const value = berhasil
      .filter((t) => toDateKey(t.date).slice(0, 7) === key)
      .reduce((sum, t) => sum + t.total, 0);
    return {
      key,
      value,
      label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(d),
    };
  });
  const maxBulan = Math.max(1, ...enamBulan.map((m) => m.value));
  const [productDraft, setProductDraft] = useState<{
    id?: number;
    name: string;
    category: string;
    price: string;
    image: string;
    inStock: boolean;
  } | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Berhasil":
      case "completed":
        return "bg-green-500/20 text-green-500";
      case "Dibatalkan":
        return "bg-red-500/20 text-red-400";
      case "processing":
        return "bg-yellow-500/20 text-yellow-500";
      case "shipped":
        return "bg-blue-500/20 text-blue-500";
      default:
        return "bg-gray-500/20 text-gray-500";
    }
  };

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddProduct = () => {
    setProductDraft({
      name: "",
      category: "",
      price: "",
      image: "",
      inStock: true,
    });
  };

  const openEditProduct = (product: Product) => {
    setProductDraft({
      id: product.id,
      name: product.name,
      category: product.category,
      price: String(Math.round(product.price * 15000)),
      image: product.image,
      inStock: product.inStock,
    });
  };

  const saveProduct = (event: React.FormEvent) => {
    event.preventDefault();
    if (!productDraft) return;

    if (productDraft.id) {
      onProductsChange(
        products.map((product) =>
          product.id === productDraft.id
            ? {
                ...product,
                name: productDraft.name,
                category: productDraft.category,
                price: Number(productDraft.price) / 15000,
                image: productDraft.image || product.image,
                inStock: productDraft.inStock,
              }
            : product,
        ),
      );
    } else {
      const nextId = Math.max(0, ...products.map((product) => product.id)) + 1;
      onProductsChange([
        ...products,
        {
          id: nextId,
          name: productDraft.name,
          category: productDraft.category,
          price: Number(productDraft.price) / 15000,
          image:
            productDraft.image ||
            "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=800&auto=format&fit=crop",
          rating: 0,
          reviews: 0,
          inStock: productDraft.inStock,
          description: "Produk baru Nusa Digital.",
          features: [],
        },
      ]);
    }

    setProductDraft(null);
  };

  const deleteProduct = (product: Product) => {
    if (window.confirm(`Hapus ${product.name} dari katalog?`)) {
      onProductsChange(products.filter((item) => item.id !== product.id));
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-white mb-2">Dasbor Admin</h1>
            <p className="text-gray-400">Kelola toko Nusa Digital Anda</p>
          </div>
          <button
            onClick={onBack}
            className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors border border-gray-700"
          >
            Kembali ke Ringkasan
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-600/20 to-blue-500/10 border border-blue-500/30 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-blue-500" />
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Total Pendapatan</p>
            <p className="text-white">{formatRupiah(totalRevenue)}</p>
            <p className="text-green-500 text-sm mt-2">Dari transaksi berhasil</p>
          </div>

          <div className="bg-gradient-to-br from-green-600/20 to-green-500/10 border border-green-500/30 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <ShoppingBag className="w-8 h-8 text-green-500" />
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Total Transaksi</p>
            <p className="text-white">{berhasil.length}</p>
            <p className="text-green-500 text-sm mt-2">{transactions.length - berhasil.length} dibatalkan</p>
          </div>

          <div className="bg-gradient-to-br from-purple-600/20 to-purple-500/10 border border-purple-500/30 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <Package className="w-8 h-8 text-purple-500" />
              <div className="text-gray-400 text-sm">{products.length} produk</div>
            </div>
            <p className="text-gray-400 text-sm mb-1">Produk</p>
            <p className="text-white">{products.filter(p => p.inStock).length} Aktif</p>
            <p className="text-purple-500 text-sm mt-2">{products.filter(p => !p.inStock).length} stok habis</p>
          </div>

          <div className="bg-gradient-to-br from-orange-600/20 to-orange-500/10 border border-orange-500/30 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-orange-500" />
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Pelanggan</p>
            <p className="text-white">{totalCustomers}</p>
            <p className="text-green-500 text-sm mt-2">Pernah bertransaksi</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-800">
          <button
            onClick={() => onTabChange("overview")}
            className={`px-4 py-2 flex items-center gap-2 transition-colors border-b-2 ${
              activeTab === "overview"
                ? "border-blue-500 text-blue-500"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Ringkasan
          </button>
          <button
            onClick={() => onTabChange("products")}
            className={`px-4 py-2 flex items-center gap-2 transition-colors border-b-2 ${
              activeTab === "products"
                ? "border-blue-500 text-blue-500"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            <Package className="w-4 h-4" />
            Produk
          </button>
          <button
            onClick={() => onTabChange("orders")}
            className={`px-4 py-2 flex items-center gap-2 transition-colors border-b-2 ${
              activeTab === "orders"
                ? "border-blue-500 text-blue-500"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Pesanan Masuk
            {pesananBaru > 0 && (
              <span className="rounded-full bg-yellow-500 px-2 py-0.5 text-[10px] text-black">{pesananBaru}</span>
            )}
          </button>
          <button
            onClick={() => onTabChange("customers")}
            className={`px-4 py-2 flex items-center gap-2 transition-colors border-b-2 ${
              activeTab === "customers"
                ? "border-blue-500 text-blue-500"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            <Users className="w-4 h-4" />
            Pelanggan
          </button>
          <button
            onClick={() => onTabChange("reports")}
            className={`px-4 py-2 flex items-center gap-2 transition-colors border-b-2 ${
              activeTab === "reports"
                ? "border-blue-500 text-blue-500"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Laporan
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {pesananBaru > 0 && (
              <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-4 sm:flex-row sm:items-center">
                <p className="text-sm text-yellow-300">
                  Ada {pesananBaru} pesanan baru yang menunggu konfirmasi Anda.
                </p>
                <button
                  onClick={() => onTabChange("orders")}
                  className="rounded-lg bg-yellow-500 px-4 py-2 text-sm text-black transition hover:bg-yellow-400"
                >
                  Buka Pesanan Masuk
                </button>
              </div>
            )}
            {/* Recent Orders */}
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-white mb-4">Transaksi Terbaru</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="text-left text-gray-400 pb-3">No. Transaksi</th>
                      <th className="text-left text-gray-400 pb-3">Pelanggan</th>
                      <th className="text-left text-gray-400 pb-3">Tanggal</th>
                      <th className="text-left text-gray-400 pb-3">Total</th>
                      <th className="text-left text-gray-400 pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-gray-800/50">
                        <td className="py-3 text-blue-500">{order.id}</td>
                        <td className="py-3 text-gray-300">{order.customerName}</td>
                        <td className="py-3 text-gray-400">{formatTanggalIndonesia(order.date)}</td>
                        <td className="py-3 text-white">{formatRupiah(order.total)}</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 rounded text-xs ${warnaStatusPesanan[order.orderStatus]}`}>
                            {order.orderStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
              <div className="rounded-lg border border-gray-800 bg-gray-900 p-6">
                <div className="mb-6 flex items-end justify-between">
                  <div>
                    <h3 className="text-white">Pendapatan 6 Bulan Terakhir</h3>
                    <p className="mt-1 text-sm text-gray-500">Dihitung dari transaksi berhasil</p>
                  </div>
                  <button
                    onClick={() => onTabChange("reports")}
                    className="text-sm text-blue-400 transition hover:text-blue-300"
                  >
                    Buka laporan lengkap
                  </button>
                </div>
                <div className="flex h-44 items-end gap-3">
                  {enamBulan.map((bulan) => (
                    <div key={bulan.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <div
                        className="w-full rounded-t bg-gradient-to-t from-blue-700 to-blue-400"
                        style={{ height: `${Math.max(2, (bulan.value / maxBulan) * 100)}%` }}
                        title={formatRupiah(bulan.value)}
                      />
                      <span className="text-[10px] text-gray-500">{bulan.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-gray-800 bg-gray-900 p-6">
                <p className="text-sm text-gray-400">Ringkasan</p>
                <dl className="mt-6 space-y-5">
                  <div>
                    <dt className="text-xs text-gray-500">Pendapatan bulan ini</dt>
                    <dd className="mt-1 text-lg text-white">{formatRupiah(pendapatanBulanIni)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">PPN terkumpul (semua periode)</dt>
                    <dd className="mt-1 text-lg text-orange-400">{formatRupiah(pajakTerkumpul)}</dd>
                  </div>
                  <div className="border-t border-gray-800 pt-5">
                    <dt className="text-xs text-gray-500">Produk terjual (semua periode)</dt>
                    <dd className="mt-1 text-xl text-green-400">
                      {berhasil.reduce((sum, t) => sum + jumlahProduk(t), 0)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <div className="space-y-6">
            {productDraft && (
              <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
                <form
                  onSubmit={saveProduct}
                  className="w-full max-w-xl rounded-2xl border border-blue-500/20 bg-gray-950 p-6 shadow-2xl"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-blue-400">Katalog</p>
                      <h3 className="mt-1 text-xl text-white">
                        {productDraft.id ? "Ubah Produk" : "Tambah Produk"}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProductDraft(null)}
                      className="text-gray-400 transition hover:text-white"
                    >
                      Tutup
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="sm:col-span-2">
                      <span className="mb-2 block text-sm text-gray-400">Nama Produk</span>
                      <input
                        required
                        value={productDraft.name}
                        onChange={(event) => setProductDraft({ ...productDraft, name: event.target.value })}
                        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none focus:border-blue-500"
                      />
                    </label>
                    <label>
                      <span className="mb-2 block text-sm text-gray-400">Kategori</span>
                      <input
                        required
                        value={productDraft.category}
                        onChange={(event) => setProductDraft({ ...productDraft, category: event.target.value })}
                        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none focus:border-blue-500"
                      />
                    </label>
                    <label>
                      <span className="mb-2 block text-sm text-gray-400">Harga Rupiah</span>
                      <input
                        required
                        min="0"
                        step="1000"
                        type="number"
                        value={productDraft.price}
                        onChange={(event) => setProductDraft({ ...productDraft, price: event.target.value })}
                        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none focus:border-blue-500"
                      />
                    </label>
                    <label className="sm:col-span-2">
                      <span className="mb-2 block text-sm text-gray-400">URL Gambar</span>
                      <input
                        type="url"
                        value={productDraft.image}
                        onChange={(event) => setProductDraft({ ...productDraft, image: event.target.value })}
                        placeholder="Opsional"
                        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none focus:border-blue-500"
                      />
                    </label>
                    <label className="flex items-center gap-3 text-sm text-gray-300 sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={productDraft.inStock}
                        onChange={(event) => setProductDraft({ ...productDraft, inStock: event.target.checked })}
                        className="h-4 w-4 accent-blue-600"
                      />
                      Produk tersedia
                    </label>
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setProductDraft(null)}
                      className="flex-1 rounded-lg border border-gray-700 bg-gray-900 py-3 text-gray-300 transition hover:bg-gray-800"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 rounded-lg bg-blue-600 py-3 text-white transition hover:bg-blue-500"
                    >
                      Simpan Produk
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Cari produk..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 hover:bg-gray-700 transition-colors">
                  <Filter className="w-4 h-4" />
                  Saring
                </button>
              </div>
              <button
                onClick={openAddProduct}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Tambah Produk
              </button>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-800/50">
                      <th className="text-left text-gray-400 p-4">Produk</th>
                      <th className="text-left text-gray-400 p-4">Kategori</th>
                      <th className="text-left text-gray-400 p-4">Harga</th>
                      <th className="text-left text-gray-400 p-4">Stok</th>
                      <th className="text-left text-gray-400 p-4">Rating</th>
                      <th className="text-left text-gray-400 p-4">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-12 h-12 rounded object-cover"
                            />
                            <span className="text-white">{product.name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-gray-400">{product.category}</td>
                        <td className="p-4 text-blue-500">{formatRupiah(product.price)}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded text-xs ${
                            product.inStock 
                              ? "bg-green-500/20 text-green-500" 
                              : "bg-red-500/20 text-red-500"
                          }`}>
                            {product.inStock ? "Tersedia" : "Stok Habis"}
                          </span>
                        </td>
                        <td className="p-4 text-yellow-500">★ {product.rating}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <button className="p-2 hover:bg-gray-700 rounded transition-colors text-gray-400 hover:text-white">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openEditProduct(product)}
                              className="p-2 hover:bg-gray-700 rounded transition-colors text-gray-400 hover:text-blue-500"
                              aria-label={`Ubah ${product.name}`}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => deleteProduct(product)}
                              className="p-2 hover:bg-gray-700 rounded transition-colors text-gray-400 hover:text-red-500"
                              aria-label={`Hapus ${product.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <TransactionHistory
            transactions={transactions}
            title="Pesanan Masuk"
            description="Terima pesanan pelanggan, ubah status (dikemas, dikirim, diterima), beri info ke pelanggan, dan cetak struk."
            onUpdateOrder={onUpdateOrder}
            onAddInfo={onAddInfo}
          />
        )}

        {/* Customers Tab */}
        {activeTab === "customers" && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h3 className="text-white mb-4">Manajemen Pelanggan</h3>
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400">Fitur manajemen pelanggan segera hadir</p>
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && <FinancialReport transactions={transactions} />}
      </div>
    </div>
  );
}
