"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { GameCard } from "@/components/games/game-card";
import { cn } from "@/lib/utils";
import type { GameDto, GenreDto } from "@/types/gamevault";

interface CatalogExplorerProps {
  initialGames: GameDto[];
  genres: GenreDto[];
  initialSearch?: string;
  initialGenre?: string;
}

export function CatalogExplorer({
  initialGames,
  genres,
  initialSearch = "",
  initialGenre = "",
}: CatalogExplorerProps) {
  const [query, setQuery] = useState(initialSearch);
  const [selectedGenre, setSelectedGenre] = useState(initialGenre);
  const [sortBy, setSortBy] = useState<"newest" | "title" | "rating">("newest");

  const filteredGames = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matched = initialGames.filter((game) => {
      const matchesQuery =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.developer.toLowerCase().includes(q) ||
        game.publisher.name.toLowerCase().includes(q);

      const matchesGenre =
        !selectedGenre || game.genres.some((genre) => genre.slug === selectedGenre);

      return matchesQuery && matchesGenre;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "rating") return (b.averageRating ?? 0) - (a.averageRating ?? 0);
      return b.releaseYear - a.releaseYear;
    });
  }, [initialGames, query, selectedGenre, sortBy]);

  return (
    <div>
      <div className="rounded-xl border border-line bg-surface p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted stroke-[1.5]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul game, developer, atau publisher"
              className="pl-10 pr-9"
              aria-label="Cari game secara langsung"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                aria-label="Bersihkan kata kunci"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="sm:col-span-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "newest" | "title" | "rating")}
              aria-label="Urutkan katalog"
              className="h-10 w-full rounded-lg border border-line-strong bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="newest">Urutkan: Rilisan terbaru</option>
              <option value="rating">Urutkan: Rating tertinggi</option>
              <option value="title">Urutkan: Abjad A ke Z</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedGenre("")}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs transition-colors cursor-pointer",
              selectedGenre === ""
                ? "bg-ink text-canvas font-medium"
                : "border border-line bg-canvas text-ink-secondary hover:text-ink"
            )}
          >
            Semua genre ({initialGames.length})
          </button>

          {genres.map((genre) => {
            const active = selectedGenre === genre.slug;
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => setSelectedGenre(active ? "" : genre.slug)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs transition-colors cursor-pointer",
                  active
                    ? "bg-accent text-ink font-medium"
                    : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                )}
              >
                {genre.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between text-xs text-ink-muted">
        <span>
          Menampilkan <strong className="font-mono text-ink">{filteredGames.length}</strong> judul
          {selectedGenre ? ` pada genre terpilih` : ""}
        </span>
        {(query || selectedGenre) && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedGenre("");
            }}
            className="text-accent hover:underline cursor-pointer"
          >
            Reset pencarian & filter
          </button>
        )}
      </div>

      {filteredGames.length === 0 ? (
        <div className="mt-6 rounded-xl border border-line bg-surface p-10 text-center">
          <h3 className="font-serif text-lg font-medium text-ink">
            Tidak ada game yang cocok dengan filter saat ini
          </h3>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Coba gunakan kata kunci yang lebih singkat atau tampilkan kembali seluruh genre.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedGenre("");
            }}
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-ink px-4 text-xs font-medium text-canvas"
          >
            Tampilkan semua game
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {filteredGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}
