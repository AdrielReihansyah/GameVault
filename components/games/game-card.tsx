import Link from "next/link";
import { Star } from "lucide-react";
import type { GameDto } from "@/types/gamevault";
import { ROUTES } from "@/lib/routes";

interface GameCardProps {
  game: GameDto;
}

export function GameCard({ game }: GameCardProps) {
  return (
    <Link
      href={ROUTES.gameDetail(game.slug)}
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors duration-150 hover:border-line-strong hover:bg-elevated/60"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-elevated">
        <img
          src={game.coverUrl}
          alt={game.title}
          loading="lazy"
          className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
        />
        <div className="absolute left-2.5 top-2.5 rounded bg-canvas/85 px-2 py-0.5 font-mono text-[11px] tabular-nums text-ink-secondary">
          {game.releaseYear}
        </div>
        {game.averageRating !== null && (
          <div className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded bg-canvas/85 px-2 py-0.5 font-mono text-[11px] tabular-nums text-ink">
            <Star className="h-3 w-3 fill-accent text-accent" />
            <span>{game.averageRating.toFixed(1)}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex flex-wrap gap-1.5">
          {game.genres.slice(0, 2).map((genre) => (
            <span
              key={genre.id}
              className="rounded border border-line px-1.5 py-0.5 text-[11px] text-ink-muted"
            >
              {genre.name}
            </span>
          ))}
        </div>

        <h3 className="mt-2 font-serif text-base font-medium leading-snug text-ink group-hover:text-accent transition-colors sm:text-lg">
          {game.title}
        </h3>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
          {game.description}
        </p>

        <div className="mt-auto pt-3 flex items-center justify-between border-t border-line/70 text-[11px] text-ink-muted">
          <span className="truncate">{game.publisher.name}</span>
          <span className="font-mono tabular-nums">{game.reviewCount} ulasan</span>
        </div>
      </div>
    </Link>
  );
}
