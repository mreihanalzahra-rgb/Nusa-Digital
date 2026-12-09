import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Monitor, ShieldCheck, UserRound } from "lucide-react";
import type { UserRole } from "../App";

interface LoginProps {
  onLogin: (username: string, password: string, role: UserRole) => boolean;
  /** Mengembalikan pesan error, atau string kosong jika berhasil */
  onRegister: (data: { name: string; username: string; password: string }) => string;
  /** Tab yang dibuka pertama kali */
  initialMode?: "masuk" | "daftar";
  /** Pesan info, misalnya saat diminta masuk sebelum membayar */
  notice?: string;
  /** Kembali ke toko tanpa masuk */
  onBack: () => void;
}

export function Login({ onLogin, onRegister, initialMode = "masuk", notice, onBack }: LoginProps) {
  const [mode, setMode] = useState<"masuk" | "daftar">(initialMode);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("Pelanggan");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const isValid = onLogin(username, password, role);

    if (!isValid) {
      setError("Username atau password salah");
      return;
    }

    setError("");
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05070b] px-4 py-10 text-white">
      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(59,130,246,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.08)_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-blue-500/20 bg-gray-950/90 shadow-2xl shadow-blue-950/40 backdrop-blur-xl lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden border-r border-blue-500/20 bg-blue-950/30 p-10 lg:flex">
          <div>
            <div className="mb-14 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/30">
                <Monitor className="h-6 w-6" />
              </span>
              <span className="text-xl font-bold tracking-tight">Nusa Digital</span>
            </div>

            <p className="mb-4 font-mono text-xs uppercase tracking-[0.24em] text-blue-400">
              Portal Akses Terpadu
            </p>
            <h1 className="max-w-sm text-4xl font-extrabold leading-tight">
              Satu akun untuk mengelola pengalaman belanja Anda.
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-gray-400">
              Masuk sebagai admin atau pelanggan untuk mengakses fitur yang sesuai dengan peran Anda.
            </p>
          </div>

          <div className="flex items-center gap-3 border-t border-blue-500/20 pt-6 text-sm text-gray-400">
            <ShieldCheck className="h-5 w-5 text-blue-400" />
            Akses aman dengan autentikasi berbasis peran
          </div>
        </section>

        <section className="p-6 sm:p-10 lg:p-12">
          <button
            type="button"
            onClick={onBack}
            className="mb-6 text-sm text-gray-400 transition hover:text-white"
          >
            ← Kembali ke toko
          </button>

          {notice && (
            <div role="status" className="mb-6 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-300">
              {notice}
            </div>
          )}

          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
                <Monitor className="h-5 w-5" />
              </span>
              <span className="text-xl font-bold">Nusa Digital</span>
            </div>
          </div>

          <div className="mb-8">
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-blue-400">Selamat Datang</p>
            <h2 className="text-3xl font-bold">{mode === "masuk" ? "Masuk ke akun" : "Buat akun pelanggan"}</h2>
            <p className="mt-2 text-sm text-gray-400">
              {mode === "masuk"
                ? "Masukkan kredensial dan pilih peran Anda."
                : "Pendaftaran hanya untuk akun pelanggan."}
            </p>
          </div>

          {mode === "masuk" ? (
            <>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="mb-2 block text-sm text-gray-300">
                Username
              </label>
              <div className="relative">
                <UserRound className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setError("");
                  }}
                  placeholder="Masukkan username"
                  className="w-full rounded-xl border border-gray-700 bg-gray-900 py-3 pl-11 pr-4 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm text-gray-300">
                Kata Sandi
              </label>
              <div className="relative">
                <LockKeyhole className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-xl border border-gray-700 bg-gray-900 py-3 pl-11 pr-12 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-500 transition hover:text-white"
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="role" className="mb-2 block text-sm text-gray-300">
                Peran
              </label>
              <select
                id="role"
                value={role}
                onChange={(event) => {
                  setRole(event.target.value as UserRole);
                  setError("");
                }}
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Admin">Admin</option>
                <option value="Pelanggan">Pelanggan</option>
              </select>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-950"
            >
              Masuk
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-400">
            Belum punya akun?{" "}
            <button
              type="button"
              onClick={() => setMode("daftar")}
              className="text-blue-400 underline-offset-2 transition hover:text-blue-300 hover:underline"
            >
              Daftar sebagai pelanggan
            </button>
          </p>

            </>
          ) : (
            <RegisterForm onRegister={onRegister} onBack={() => setMode("masuk")} />
          )}
        </section>
      </div>
    </main>
  );
}

const fieldClass =
  "w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

function RegisterForm({
  onRegister,
  onBack,
}: {
  onRegister: LoginProps["onRegister"];
  onBack: () => void;
}) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (name.trim().length < 2) {
      setError("Nama lengkap minimal 2 huruf.");
      return;
    }
    if (!/^[a-z0-9_]{4,20}$/.test(username.trim().toLowerCase())) {
      setError("Username 4-20 karakter, hanya huruf, angka, atau garis bawah (_).");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }
    if (password !== confirm) {
      setError("Konfirmasi kata sandi tidak sama.");
      return;
    }

    const hasil = onRegister({ name, username, password });
    if (hasil) setError(hasil);
  };

  const clearError = () => setError("");

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="reg-name" className="mb-2 block text-sm text-gray-300">
            Nama lengkap
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearError();
            }}
            placeholder="Contoh: Budi Santoso"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="reg-username" className="mb-2 block text-sm text-gray-300">
            Username
          </label>
          <input
            id="reg-username"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(event) => {
              setUsername(event.target.value);
              clearError();
            }}
            placeholder="Huruf kecil, angka, atau _"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="reg-password" className="mb-2 block text-sm text-gray-300">
            Kata sandi
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError();
              }}
              placeholder="Minimal 6 karakter"
              className={`${fieldClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-500 transition hover:text-white"
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="reg-confirm" className="mb-2 block text-sm text-gray-300">
            Ulangi kata sandi
          </label>
          <input
            id="reg-confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(event) => {
              setConfirm(event.target.value);
              clearError();
            }}
            placeholder="Ketik ulang kata sandi"
            className={fieldClass}
          />
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-950"
        >
          Daftar dan Masuk
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-gray-400">
        Sudah punya akun?{" "}
        <button
          type="button"
          onClick={onBack}
          className="text-blue-400 underline-offset-2 transition hover:text-blue-300 hover:underline"
        >
          Masuk
        </button>
      </p>
    </>
  );
}
