"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn, signUp } from "@/lib/auth-client";
import { ROUTES } from "@/lib/routes";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || ROUTES.backlog;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (mode === "register") {
        const res = await signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });

        if (res.error) {
          setError(res.error.message || "Pendaftaran gagal. Periksa email dan kata sandi.");
          setLoading(false);
          return;
        }
      } else {
        const res = await signIn.email({
          email: email.trim(),
          password,
        });

        if (res.error) {
          if (res.error.status === 503 || (res.error.status && res.error.status >= 500)) {
            setError(
              res.error.message ||
                "Database belum terhubung (.env / DATABASE_URL belum dikonfigurasi)."
            );
          } else {
            setError("Email atau kata sandi tidak cocok.");
          }
          setLoading(false);
          return;
        }
      }

      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Layanan autentikasi belum dapat dihubungi. Pastikan DATABASE_URL sudah aktif.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <p className="font-mono text-xs text-accent">
        {mode === "login" ? "SESI PENGGUNA" : "PENDAFTARAN AKUN"}
      </p>
      <h1 className="mt-1.5 font-serif text-2xl font-medium text-ink">
        {mode === "login" ? "Masuk ke GameVault" : "Buat Akun GameVault"}
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
        {mode === "login"
          ? "Akses wishlist, catatan jam bermain, dan ulasan pribadimu."
          : "Mulai catat daftar antrean game hingga tamat dalam satu tempat."}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "register" && (
          <div>
            <label className="block text-xs text-ink-secondary" htmlFor="auth-name">
              Nama lengkap
            </label>
            <Input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Raka Pratama"
              className="mt-1 bg-canvas"
              required
              minLength={2}
            />
          </div>
        )}

        <div>
          <label className="block text-xs text-ink-secondary" htmlFor="auth-email">
            Alamat email
          </label>
          <Input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.id"
            className="mt-1 bg-canvas"
            required
          />
        </div>

        <div>
          <label className="block text-xs text-ink-secondary" htmlFor="auth-password">
            Kata sandi (minimal 8 karakter)
          </label>
          <Input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 bg-canvas"
            required
            minLength={8}
          />
        </div>

        {error && (
          <div className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-xs text-danger">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading
            ? "Memproses..."
            : mode === "login"
              ? "Masuk sekarang"
              : "Daftar akun baru"}
        </Button>
      </form>

      {mode === "login" && (
        <div className="mt-5 rounded-lg border border-line bg-canvas p-3.5 text-xs text-ink-secondary">
          <p className="font-mono text-[11px] text-ink-muted">AKUN DEMO (SEED)</p>
          <p className="mt-1 font-mono">Admin: admin@demo.id / DemoAdmin123!</p>
          <p className="mt-0.5 font-mono">User : user@demo.id / DemoUser123!</p>
        </div>
      )}

      <p className="mt-5 text-center text-xs text-ink-secondary">
        {mode === "login" ? (
          <>
            Belum punya akun?{" "}
            <Link href={ROUTES.register} className="text-accent hover:underline">
              Daftar di sini
            </Link>
          </>
        ) : (
          <>
            Sudah punya akun?{" "}
            <Link href={ROUTES.login} className="text-accent hover:underline">
              Masuk di sini
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
