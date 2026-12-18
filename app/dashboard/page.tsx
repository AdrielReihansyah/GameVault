import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ROUTES } from "@/lib/routes";

export default async function DashboardOverviewPage() {
  const [
    gameCount,
    genreCount,
    publisherCount,
    reviewCount,
    backlogCount,
    genresWithCount,
    recentGames,
  ] = await Promise.all([
    prisma.game.count(),
    prisma.genre.count(),
    prisma.publisher.count(),
    prisma.review.count(),
    prisma.backlog.count(),
    prisma.genre.findMany({
      include: { _count: { select: { games: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.game.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        publisher: { select: { name: true } },
      },
    }),
  ]);

  const maxGenreGames = Math.max(1, ...genresWithCount.map((g) => g._count.games));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-5">
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs text-ink-muted">Total game</div>
          <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink">
            {gameCount}
          </div>
          <Link
            href={ROUTES.dashboard.games}
            className="mt-2 inline-block text-xs text-accent hover:underline"
          >
            Kelola katalog →
          </Link>
        </div>

        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs text-ink-muted">Genre aktif</div>
          <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink">
            {genreCount}
          </div>
          <Link
            href={ROUTES.dashboard.genres}
            className="mt-2 inline-block text-xs text-ink-secondary hover:text-ink"
          >
            Atur genre →
          </Link>
        </div>

        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs text-ink-muted">Publisher</div>
          <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink">
            {publisherCount}
          </div>
          <Link
            href={ROUTES.dashboard.publishers}
            className="mt-2 inline-block text-xs text-ink-secondary hover:text-ink"
          >
            Atur publisher →
          </Link>
        </div>

        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs text-ink-muted">Ulasan pembaca</div>
          <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink">
            {reviewCount}
          </div>
          <Link
            href={ROUTES.dashboard.reviews}
            className="mt-2 inline-block text-xs text-ink-secondary hover:text-ink"
          >
            Moderasi →
          </Link>
        </div>

        <div className="col-span-2 lg:col-span-1 rounded-xl border border-line bg-surface p-4">
          <div className="text-xs text-ink-muted">Log backlog user</div>
          <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink">
            {backlogCount}
          </div>
          <span className="mt-2 inline-block text-xs text-ink-muted">Wishlist & tamat</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-line bg-surface p-5">
          <h2 className="font-serif text-lg font-medium text-ink">Distribusi Game per Genre</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Perbandingan jumlah judul berdasarkan relasi many-to-many Game dan Genre.
          </p>

          <div className="mt-5 space-y-3">
            {genresWithCount.map((genre) => {
              const pct = Math.round((genre._count.games / maxGenreGames) * 100);
              return (
                <div key={genre.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink">{genre.name}</span>
                    <span className="font-mono tabular-nums text-ink-secondary">
                      {genre._count.games} judul
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${Math.max(6, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-line bg-surface p-5">
          <h2 className="font-serif text-lg font-medium text-ink">Entri Katalog Terbaru</h2>
          <p className="mt-1 text-xs text-ink-muted">Lima judul terakhir yang masuk ke database.</p>

          <div className="mt-4 divide-y divide-line">
            {recentGames.map((g) => (
              <div key={g.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <Link
                    href={ROUTES.gameDetail(g.slug)}
                    className="block truncate text-sm font-medium text-ink hover:text-accent"
                  >
                    {g.title}
                  </Link>
                  <span className="text-xs text-ink-muted">{g.publisher.name}</span>
                </div>
                <span className="shrink-0 rounded bg-canvas px-2 py-0.5 font-mono text-xs tabular-nums text-ink-secondary">
                  {g.releaseYear}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
