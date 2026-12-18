import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { GameCard } from "@/components/games/game-card";
import { ROUTES } from "@/lib/routes";
import { formatUsdPrice } from "@/lib/utils";
import type { CheapSharkDealDto, GameDto } from "@/types/gamevault";

export function HomeHeroSection({ featuredGame }: { featuredGame: GameDto | undefined }) {
  return (
    <section className="relative flex min-h-[calc(100dvh-var(--nav-h))] items-center border-b border-line bg-canvas">
      <Container className="py-[clamp(48px,8vh,96px)]">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6 animate-entrance">
            <div className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-1 text-xs text-ink-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>Arsip Kurasi & Pelacak Progres Bermain</span>
            </div>

            <h1 className="mt-5 font-serif text-[clamp(34px,5vw,58px)] font-medium leading-[1.08] tracking-tight text-ink">
              Catat semua game yang ingin kamu mainkan hingga tamat
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary">
              Susun daftar antrean bermain tanpa tumpukan tab browser. Cek perbandingan diskon
              resmi lintas toko PC dari CheapShark, simpan catatan jam bermain, dan tulis ulasan
              jujur untuk komunitas.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={ROUTES.games}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-ink px-5 text-sm font-medium text-canvas hover:bg-ink/90 transition-colors"
              >
                Telusuri katalog
                <ArrowRight className="h-4 w-4 stroke-[1.5]" />
              </Link>
              <Link
                href={ROUTES.backlog}
                className="inline-flex h-11 items-center rounded-lg border border-line-strong bg-surface px-5 text-sm text-ink hover:bg-elevated transition-colors"
              >
                Buka backlog saya
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 animate-entrance-delay">
            <div className="overflow-hidden rounded-2xl border border-line-strong bg-surface p-4 sm:p-6">
              <div className="flex items-center justify-between border-b border-line pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-ink-muted">CATATAN LOG #01</span>
                </div>
                <span className="rounded bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent">
                  Sorotan Katalog
                </span>
              </div>

              {featuredGame ? (
                <div className="mt-4">
                  <div className="aspect-[16/9] overflow-hidden rounded-lg border border-line bg-elevated">
                    <img
                      src={featuredGame.coverUrl}
                      alt={featuredGame.title}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-xl font-medium text-ink">
                        {featuredGame.title}
                      </h2>
                      <p className="text-xs text-ink-muted">
                        {featuredGame.developer} · {featuredGame.publisher.name} (
                        {featuredGame.releaseYear})
                      </p>
                    </div>
                    <Link
                      href={ROUTES.gameDetail(featuredGame.slug)}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Lihat rincian & harga →
                    </Link>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-line pt-4">
                    <div className="rounded-lg bg-elevated/70 p-2.5">
                      <div className="text-[11px] text-ink-muted">Status</div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-ink">
                        <span className="h-2 w-2 rounded-full bg-status-playing" />
                        Sedang dimainkan
                      </div>
                    </div>
                    <div className="rounded-lg bg-elevated/70 p-2.5">
                      <div className="text-[11px] text-ink-muted">Durasi tercatat</div>
                      <div className="mt-1 font-mono text-xs tabular-nums text-ink">64 jam</div>
                    </div>
                    <div className="rounded-lg bg-elevated/70 p-2.5">
                      <div className="text-[11px] text-ink-muted">Skor pembaca</div>
                      <div className="mt-1 font-mono text-xs tabular-nums text-ink">
                        {featuredGame.averageRating ? `${featuredGame.averageRating} / 5.0` : "Baru"}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function FeaturedCatalogSection({ games }: { games: GameDto[] }) {
  return (
    <Section>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-accent">PILIHAN REDAKSI</p>
            <h2 className="mt-1 font-serif text-[clamp(24px,3vw,34px)] font-medium text-ink">
               Rilisan penting untuk masuk daftar mainmu
            </h2>
          </div>
          <Link
            href={ROUTES.games}
            className="text-sm text-ink-secondary hover:text-ink transition-colors"
          >
            Lihat seluruh koleksi ({games.length}+) →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {games.slice(0, 8).map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </Container>
    </Section>
  );
}

export function LiveDealsTickerSection({ deals }: { deals: CheapSharkDealDto[] }) {
  if (deals.length === 0) return null;

  return (
    <Section pad="sm" className="border-t border-line bg-surface/40">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-ink-muted">INTEGRASI CHEAPSHARK LIVE</p>
            <h2 className="mt-1 font-serif text-2xl font-medium text-ink">
              Potongan harga aktif di toko digital hari ini
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted">Data diperbarui dari CheapShark</span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {deals.map((deal) => (
            <a
              key={deal.dealID}
              href={deal.dealUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-line bg-surface p-4 hover:border-line-strong hover:bg-elevated transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <span className="truncate">{deal.storeName}</span>
                  <span className="rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-accent">
                    -{deal.savingsPercent}%
                  </span>
                </div>
                <h3 className="mt-2 line-clamp-2 text-sm font-medium text-ink group-hover:text-accent transition-colors">
                  {deal.title}
                </h3>
              </div>

              <div className="mt-4 flex items-baseline justify-between border-t border-line pt-3">
                <div className="flex items-baseline gap-2 font-mono tabular-nums">
                  <span className="text-sm font-medium text-ink">
                    {formatUsdPrice(deal.salePrice)}
                  </span>
                  <span className="text-xs text-ink-muted line-through">
                    {formatUsdPrice(deal.normalPrice)}
                  </span>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-ink-muted group-hover:text-ink" />
              </div>
            </a>
          ))}
        </div>
      </Container>
    </Section>
  );
}
