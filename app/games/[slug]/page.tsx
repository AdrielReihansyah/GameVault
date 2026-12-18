import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Star } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getGameDetailBySlug } from "@/lib/data";
import { getServerSessionUser } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { CheapSharkDealsPanel } from "@/components/games/cheapshark-deals-panel";
import { BacklogQuickForm } from "@/components/games/backlog-quick-form";
import { ReviewSectionClient } from "@/components/games/review-section-client";
import { ROUTES } from "@/lib/routes";
import type { PlayStatusType } from "@/types/gamevault";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { game } = await getGameDetailBySlug(slug);

  if (!game) {
    return {
      title: "Game Tidak Ditemukan",
      description: "Halaman detail game yang kamu cari tidak terdaftar di arsip GameVault.",
    };
  }

  return {
    title: `${game.title} (${game.releaseYear})`,
    description: game.description.slice(0, 155),
  };
}

export default async function GameDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [{ game, reviews }, currentUser] = await Promise.all([
    getGameDetailBySlug(slug),
    getServerSessionUser(),
  ]);

  if (!game) {
    notFound();
  }

  let existingBacklog: {
    id: string;
    wishlisted: boolean;
    status: PlayStatusType;
    hoursPlayed: number;
    notes: string | null;
  } | null = null;

  if (currentUser && isDatabaseConfigured()) {
    try {
      const row = await prisma.backlog.findUnique({
        where: {
          userId_gameId: {
            userId: currentUser.id,
            gameId: game.id,
          },
        },
      });
      if (row) {
        existingBacklog = {
          id: row.id,
          wishlisted: row.wishlisted,
          status: row.status,
          hoursPlayed: row.hoursPlayed,
          notes: row.notes,
        };
      }
    } catch {
      existingBacklog = null;
    }
  }

  return (
    <Section pad="sm">
      <Container>
        <Link
          href={ROUTES.games}
          className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke katalog
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-8">
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="aspect-[16/9] w-full bg-elevated">
                <img
                  src={game.coverUrl}
                  alt={game.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-elevated px-2.5 py-0.5 font-mono text-xs tabular-nums text-ink-secondary">
                    {game.releaseYear}
                  </span>
                  {game.genres.map((genre) => (
                    <Link
                      key={genre.id}
                      href={`${ROUTES.games}?genre=${genre.slug}`}
                      className="rounded border border-line px-2.5 py-0.5 text-xs text-ink-secondary hover:border-accent hover:text-ink transition-colors"
                    >
                      {genre.name}
                    </Link>
                  ))}
                  {game.averageRating !== null && (
                    <span className="ml-auto inline-flex items-center gap-1 rounded bg-accent-soft px-2.5 py-0.5 font-mono text-xs tabular-nums text-accent">
                      <Star className="h-3.5 w-3.5 fill-accent" />
                      {game.averageRating.toFixed(1)} ({game.reviewCount})
                    </span>
                  )}
                </div>

                <h1 className="mt-4 font-serif text-[clamp(28px,4vw,42px)] font-medium leading-tight text-ink">
                  {game.title}
                </h1>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-ink-secondary">
                  {game.description}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-3 text-xs">
                  <div>
                    <dt className="text-ink-muted">Developer</dt>
                    <dd className="mt-1 font-medium text-ink">{game.developer}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Publisher</dt>
                    <dd className="mt-1 font-medium text-ink">
                      {game.publisher.name} ({game.publisher.country})
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="text-ink-muted">Platform</dt>
                    <dd className="mt-1 font-medium text-ink">{game.platforms}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <ReviewSectionClient
              gameId={game.id}
              reviews={reviews}
              currentUser={currentUser}
            />
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <BacklogQuickForm
              gameId={game.id}
              isAuthenticated={Boolean(currentUser)}
              initialEntry={existingBacklog}
            />

            <Suspense
              fallback={
                <div className="h-56 animate-pulse rounded-xl border border-line bg-surface p-5" />
              }
            >
              <CheapSharkDealsPanel query={game.cheapSharkQuery ?? game.title} />
            </Suspense>
          </aside>
        </div>
      </Container>
    </Section>
  );
}
