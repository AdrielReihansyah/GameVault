import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { CatalogExplorer } from "@/components/games/catalog-explorer";
import { listAllGenres, listCatalogGames } from "@/lib/data";

export const metadata: Metadata = {
  title: "Katalog Game",
  description:
    "Cari dan saring koleksi game berdasarkan genre, studio pengembang, publisher, dan tahun rilis.",
};

export default async function GamesCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ cari?: string; genre?: string }>;
}) {
  const resolvedParams = await searchParams;
  const [{ games, usingFallback }, genres] = await Promise.all([
    listCatalogGames(),
    listAllGenres(),
  ]);

  return (
    <Section pad="sm">
      <Container>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-accent">ARSIP PUBLIK</p>
            <h1 className="mt-1 font-serif text-[clamp(28px,4vw,42px)] font-medium text-ink">
              Katalog Game
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Ketik judul atau pilih genre di bawah untuk menyaring koleksi secara langsung.
            </p>
          </div>
          {usingFallback && (
            <span className="rounded border border-line bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-muted">
              Mode Pratinjau Seed
            </span>
          )}
        </div>

        <CatalogExplorer
          initialGames={games}
          genres={genres}
          initialSearch={resolvedParams.cari ?? ""}
          initialGenre={resolvedParams.genre ?? ""}
        />
      </Container>
    </Section>
  );
}
