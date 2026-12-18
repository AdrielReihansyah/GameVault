"use client";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export default function GamesError({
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
          <p className="font-mono text-xs text-danger">GANGGUAN PEMUATAN KATALOG</p>
          <h2 className="mt-2 font-serif text-2xl font-medium text-ink">
            Katalog belum dapat dimuat saat ini
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">
            {error.message || "Terjadi kendala saat mengambil daftar game atau layanan harga."}
          </p>
          <Button onClick={reset} className="mt-5">
            Coba muat ulang
          </Button>
        </div>
      </Container>
    </Section>
  );
}
