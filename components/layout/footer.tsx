import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ROUTES } from "@/lib/routes";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface/50 py-10">
      <Container className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-xs bg-accent" />
            <span className="font-serif text-base font-medium text-ink">GameVault</span>
          </div>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">
            Katalog kurasi game, pelacak backlog pribadi, dan pemantau harga lintas toko digital
            berbasis CheapShark API.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-ink-secondary">
          <Link href={ROUTES.games} className="hover:text-ink transition-colors">
            Katalog Game
          </Link>
          <Link href={ROUTES.backlog} className="hover:text-ink transition-colors">
            Backlog Pribadi
          </Link>
          <Link href={ROUTES.about} className="hover:text-ink transition-colors">
            Tentang Proyek
          </Link>
          <span className="font-mono text-[11px] text-ink-muted">PW2026 · UNPAS</span>
        </div>
      </Container>
    </footer>
  );
}
