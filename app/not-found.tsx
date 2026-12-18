import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ROUTES } from "@/lib/routes";

export default function NotFound() {
  return (
    <Section pad="lg">
      <Container size="narrow" className="text-center">
        <p className="font-mono text-xs text-accent">KODE STATUS 404</p>
        <h1 className="mt-3 font-serif text-[clamp(32px,5vw,48px)] font-medium text-ink">
          Arsip yang kamu cari tidak ditemukan
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-secondary">
          Judul game atau alamat halaman tersebut belum terdaftar di database GameVault atau sudah
          dipindahkan oleh pengelola katalog.
        </p>
        <div className="mt-7 flex justify-center gap-3">
          <Link
            href={ROUTES.games}
            className="inline-flex h-10 items-center rounded-lg bg-ink px-4 text-sm font-medium text-canvas hover:bg-ink/90 transition-colors"
          >
            Buka katalog game
          </Link>
          <Link
            href={ROUTES.home}
            className="inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface px-4 text-sm text-ink hover:bg-elevated transition-colors"
          >
            Kembali ke beranda
          </Link>
        </div>
      </Container>
    </Section>
  );
}
