import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Tentang Proyek",
  description:
    "Informasi arsitektur, basis data relasional, dan pembagian modul fitur aplikasi GameVault untuk Tugas Besar Praktikum Web.",
};

export default function AboutPage() {
  return (
    <Section>
      <Container size="narrow">
        <p className="font-mono text-xs text-accent">DOKUMENTASI ARSIP</p>
        <h1 className="mt-2 font-serif text-[clamp(30px,4vw,44px)] font-medium leading-tight text-ink">
          Tentang GameVault
        </h1>

        <p className="mt-5 text-base leading-relaxed text-ink-secondary">
          GameVault dirancang untuk satu kebutuhan sederhana: membantu pemain mencatat daftar game
          yang menumpuk di berbagai platform, memantau status penyelesaian dari belum dimainkan
          hingga tamat, serta mengecek potongan harga resmi lintas toko digital sebelum membeli.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-5">
            <p className="font-mono text-xs text-ink-muted">ARSITEKTUR</p>
            <h2 className="mt-1.5 font-serif text-lg font-medium text-ink">
              Next.js 16 & Prisma PostgreSQL
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Dibangun menggunakan App Router dengan Server Components sebagai standar utama,
              autentikasi sesi berbasis Better Auth, serta skema relasional lima tabel di Supabase.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-surface p-5">
            <p className="font-mono text-xs text-ink-muted">INTEGRASI HARGA</p>
            <h2 className="mt-1.5 font-serif text-lg font-medium text-ink">CheapShark Public API</h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Setiap halaman detail game mengambil penawaran diskon waktu nyata dari Steam, GOG,
              Humble Store, Fanatical, dan Epic Games Store langsung di sisi server.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-line bg-surface p-6">
          <h2 className="font-serif text-xl font-medium text-ink">Lima Pilar Fitur Utama</h2>
          <ol className="mt-4 space-y-3 text-sm text-ink-secondary">
            <li>
              <strong className="text-ink">1. Autentikasi & Proteksi Role:</strong> Sesi pengguna dan
              admin dengan pemeriksaan hak akses langsung di server.
            </li>
            <li>
              <strong className="text-ink">2. Katalog Publik & Live Search:</strong> Pencarian
              instan serta penyaringan berdasarkan relasi many-to-many genre.
            </li>
            <li>
              <strong className="text-ink">3. Backlog & Wishlist Pribadi:</strong> Pelacakan status
              Belum Dimainkan, Sedang Dimainkan, dan Tamat beserta durasi jam bermain.
            </li>
            <li>
              <strong className="text-ink">4. Ulasan Pembaca & CheapShark Deals:</strong> Sistem
              rating komunitas dan pembanding diskon lintas toko.
            </li>
            <li>
              <strong className="text-ink">5. Dashboard Admin & CRUD Master:</strong> Statistik
              katalog serta manajemen data Game, Genre, Publisher, dan moderasi ulasan.
            </li>
          </ol>

          <div className="mt-6 pt-5 border-t border-line flex flex-wrap gap-3">
            <Link
              href={ROUTES.games}
              className="inline-flex h-9 items-center rounded-lg bg-ink px-4 text-xs font-medium text-canvas"
            >
              Jelajahi katalog sekarang
            </Link>
            <Link
              href={ROUTES.register}
              className="inline-flex h-9 items-center rounded-lg border border-line-strong bg-canvas px-4 text-xs text-ink"
            >
              Buat akun baru
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}
