"use client";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export default function GameDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Section>
      <Container size="narrow">
        <div className="rounded-xl border border-danger/30 bg-surface p-8 text-center">
          <p className="font-mono text-xs text-danger">GAGAL MEMUAT DETAIL GAME</p>
          <h2 className="mt-2 font-serif text-2xl font-medium text-ink">
            Rincian game atau informasi harga gagal diambil
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">
            {error.message || "Silakan periksa koneksi atau muat ulang halaman ini."}
          </p>
          <Button onClick={reset} className="mt-5">
            Muat ulang halaman
          </Button>
        </div>
      </Container>
    </Section>
  );
}
