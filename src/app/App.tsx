import { useState } from "react";
import { Header } from "./components/Header";
import { HomePage } from "./components/HomePage";
import { ProductGrid } from "./components/ProductGrid";
import { ProductDetail } from "./components/ProductDetail";
import { Cart } from "./components/Cart";
import { Checkout, type PlaceOrderData } from "./components/Checkout";
import { OrderSuccess } from "./components/OrderSuccess";
import { Login } from "./components/Login";
import { UserAccount } from "./components/UserAccount";
import { AdminDashboard } from "./components/AdminDashboard";
import { Footer } from "./components/Footer";
import { TransactionHistory } from "./components/TransactionHistory";
import { useTransactions } from "./hooks/useTransactions";
import { useAccounts } from "./hooks/useAccounts";
import type { StatusPesanan, Transaction } from "./types/transaction";
import { hitungRincian } from "./utils/transaction";
import { products } from "./data/products";
import { Product, CartItem } from "./types/product";

type View = "home" | "grid" | "detail" | "cart" | "checkout" | "success" | "login" | "account" | "history" | "admin";
type AdminSection = "overview" | "products" | "orders" | "customers" | "reports";
export type UserRole = "Admin" | "Pelanggan";

export interface AuthUser {
  username: string;
  name: string;
  role: UserRole;
}

const dummyUsers: Array<AuthUser & { password: string }> = [
  { username: "rehan", password: "12345678", name: "Rehan", role: "Admin" },
  { username: "romi", password: "12345678", name: "Romi", role: "Pelanggan" },
];

export default function App() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [view, setView] = useState<View>("home");
  const [inventoryProducts, setInventoryProducts] = useState<Product[]>(products);
  const [adminSection, setAdminSection] = useState<AdminSection>("overview");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);
  const [afterLogin, setAfterLogin] = useState<View | null>(null);
  const [loginNotice, setLoginNotice] = useState("");
  const [loginMode, setLoginMode] = useState<"masuk" | "daftar">("masuk");
  const { transactions, addTransaction, updateOrder, addInfo, gagalSimpan } = useTransactions();
  const { accounts, addAccount } = useAccounts();

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setView("detail");
  };

  const handleBackToGrid = () => {
    setView("grid");
    setSelectedProduct(null);
  };

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    setView("grid");
  };

  const handleShopNow = () => {
    setSelectedCategory("Semua");
    setView("grid");
  };

  const openLogin = (mode: "masuk" | "daftar", next: View | null = null, notice = "") => {
    setLoginMode(mode);
    setAfterLogin(next);
    setLoginNotice(notice);
    setView("login");
  };

  const closeLogin = () => {
    setAfterLogin(null);
    setLoginNotice("");
    setView("home");
  };

  /** Pembayaran hanya untuk pelanggan yang sudah masuk */
  const goToCheckout = () => {
    if (!authUser) {
      openLogin("masuk", "checkout", "Masuk atau daftar dulu untuk melanjutkan pembayaran. Keranjang Anda tetap aman.");
      return;
    }
    setView("checkout");
  };

  const handleAddToCart = (product: Product) => {
    if (!product.inStock) return;

    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.product.id === product.id);
      
      if (existingItem) {
        return prevItems.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      
      return [...prevItems, { product, quantity: 1 }];
    });

    setView("cart");
  };

  const handleBuyNow = (product: Product) => {
    if (!product.inStock) return;

    // Add to cart if not already there
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.product.id === product.id);
      
      if (existingItem) {
        return prevItems;
      }
      
      return [...prevItems, { product, quantity: 1 }];
    });

    // Go directly to checkout
    goToCheckout();
  };

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    if (quantity < 1) return;
    
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCartItems(prevItems => prevItems.filter(item => item.product.id !== productId));
  };

  const handlePlaceOrder = (data: PlaceOrderData) => {
    if (!authUser || cartItems.length === 0) return;

    const items = cartItems.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
    }));

    const transaction = addTransaction({
      customerName: authUser.name,
      customerUsername: authUser.username,
      items,
      ...hitungRincian(items, { kirim: true }),
      method: data.method,
      status: "Berhasil",
      shippingAddress: data.address,
      paymentDetail: data.paymentDetail,
      midtransOrderId: data.midtransOrderId,
    });

    setLastTransaction(transaction);
    setCartItems([]);
    setView("success");
  };

  const handleLogin = (username: string, password: string, role: UserRole) => {
    const semuaAkun: Array<AuthUser & { password: string }> = [
      ...dummyUsers,
      ...accounts.map((account) => ({ ...account, role: "Pelanggan" as UserRole })),
    ];
    const matchedUser = semuaAkun.find(
      (user) =>
        user.username === username.trim().toLowerCase() &&
        user.password === password &&
        user.role === role,
    );

    if (!matchedUser) return false;

    setAuthUser({
      username: matchedUser.username,
      name: matchedUser.name,
      role: matchedUser.role,
    });
    setView(matchedUser.role === "Admin" ? "admin" : (afterLogin ?? "home"));
    setAfterLogin(null);
    setLoginNotice("");
    return true;
  };

  /** Mengembalikan pesan error, atau string kosong jika pendaftaran berhasil */
  const handleRegister = (data: { name: string; username: string; password: string }) => {
    const username = data.username.trim().toLowerCase();
    const sudahDipakai = [...dummyUsers, ...accounts].some((user) => user.username === username);
    if (sudahDipakai) return "Username sudah dipakai. Coba username lain.";

    const name = data.name.trim();
    addAccount({ username, password: data.password, name });
    setAuthUser({ username, name, role: "Pelanggan" });
    setView(afterLogin ?? "home");
    setAfterLogin(null);
    setLoginNotice("");
    return "";
  };

  const handleLogout = () => {
    setAuthUser(null);
    setCartItems([]);
    setSelectedProduct(null);
    setLastTransaction(null);
    setAdminSection("overview");
    setView("home");
  };

  const totalCartItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavigation = (destination: string) => {
    if (destination === "home") {
      setView("home");
      return;
    }
    if (destination === "products" || destination === "categories") {
      setSelectedCategory("Semua");
      setView("grid");
      return;
    }
    if (destination === "account" || destination === "history") {
      if (!authUser) {
        openLogin("masuk", destination, "Masuk dulu untuk melihat riwayat dan status pesanan Anda.");
        return;
      }
      setView(destination);
      return;
    }
    if (destination.startsWith("admin-") && authUser?.role === "Admin") {
      const section = destination.replace("admin-", "") as AdminSection;
      setAdminSection(section);
      setView("admin");
    }
  };

  if (view === "login") {
    return (
      <Login
        key={loginMode}
        initialMode={loginMode}
        notice={loginNotice}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onBack={closeLogin}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-black">
      <Header
        cartItemCount={totalCartItems}
        pendingOrders={
          authUser?.role === "Admin" ? transactions.filter((t) => t.orderStatus === "Menunggu Konfirmasi").length : 0
        }
        onCartClick={() => setView("cart")}
        onLogoClick={() => setView(authUser?.role === "Admin" ? "admin" : "home")}
        onAccountClick={() => setView(authUser?.role === "Admin" ? "admin" : "account")}
        onLogout={handleLogout}
        onLoginClick={() => openLogin("masuk")}
        onRegisterClick={() => openLogin("daftar")}
        currentUser={authUser}
        onNavigate={handleNavigation}
      />

      {gagalSimpan && (
        <div role="alert" className="bg-yellow-500/10 px-4 py-2 text-center text-sm text-yellow-300">
          Penyimpanan browser penuh. Pesanan atau foto terbaru tidak akan tersimpan jika halaman dimuat ulang.
        </div>
      )}

      <main className="flex-1">
        {view === "home" && (
          <HomePage
            onCategoryClick={handleCategoryClick}
            onShopNow={handleShopNow}
            onProductClick={handleProductClick}
            featuredProducts={inventoryProducts.filter(p => p.rating >= 4.5)}
          />
        )}

        {view === "grid" && (
          <ProductGrid
            products={inventoryProducts.filter(product => selectedCategory === "Semua" || product.category === selectedCategory)}
            onProductClick={handleProductClick}
            onAddToCart={handleAddToCart}
          />
        )}

        {view === "detail" && selectedProduct && (
          <ProductDetail
            product={selectedProduct}
            onBack={handleBackToGrid}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
          />
        )}

        {view === "cart" && (
          <Cart
            cartItems={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onContinueShopping={handleBackToGrid}
            onProceedToCheckout={goToCheckout}
          />
        )}

        {view === "checkout" && authUser && (
          <Checkout
            cartItems={cartItems}
            customerName={authUser.name}
            onBack={() => setView("cart")}
            onPlaceOrder={handlePlaceOrder}
          />
        )}

        {view === "success" && (
          <OrderSuccess
            transaction={lastTransaction}
            onBackHome={() => setView("home")}
            onViewHistory={() => setView("history")}
          />
        )}

        {view === "history" && authUser && (
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <TransactionHistory
              transactions={transactions.filter((t) => t.customerUsername === authUser.username)}
              title="Riwayat Pembelian"
              description="Semua pembelian Anda. Klik baris untuk melihat alur pesanan (dikemas, dikirim, diterima) dan struk."
            />
          </div>
        )}

        {view === "account" && authUser && (
          <UserAccount
            onBack={handleBackToGrid}
            onLogout={handleLogout}
            isLoggedIn
            userEmail={`${authUser.username}@nusadigital.id`}
            transactions={transactions.filter((t) => t.customerUsername === authUser.username)}
          />
        )}

        {view === "admin" && authUser?.role === "Admin" && (
          <AdminDashboard
            products={inventoryProducts}
            transactions={transactions}
            onUpdateOrder={(id: string, status: StatusPesanan, note: string, foto?: string) =>
              updateOrder(id, status, note, authUser.name, foto)
            }
            onAddInfo={(id: string, note: string) => addInfo(id, note, authUser.name)}
            activeTab={adminSection}
            onTabChange={setAdminSection}
            onProductsChange={setInventoryProducts}
            onBack={() => {
              setAdminSection("overview");
              setView("admin");
            }}
          />
        )}
      </main>

      <Footer
        onAdminClick={
          authUser?.role === "Admin"
            ? () => {
                setAdminSection("overview");
                setView("admin");
              }
            : undefined
        }
      />
    </div>
  );
}
