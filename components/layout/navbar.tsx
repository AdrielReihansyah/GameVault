"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, LogOut, LayoutDashboard, Bookmark } from "lucide-react";
import { Container } from "@/components/ui/container";
import { ROUTES } from "@/lib/routes";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: ROUTES.home, label: "Beranda" },
  { href: ROUTES.games, label: "Katalog" },
  { href: ROUTES.backlog, label: "Backlog & Wishlist" },
  { href: ROUTES.about, label: "Tentang" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user as { name?: string; role?: string } | undefined;
  const isAdmin = user?.role === "admin";

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    await signOut();
    setMobileOpen(false);
    router.push(ROUTES.home);
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 h-[var(--nav-h)] border-b border-line bg-canvas/95 backdrop-blur-sm">
      <Container className="flex h-full items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Link
            href={ROUTES.home}
            className="flex items-center gap-2.5 text-ink focus-visible:outline-none"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-xs bg-accent" />
            <span className="font-serif text-lg font-medium tracking-tight">GameVault</span>
            <span className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[11px] text-ink-muted sm:inline-block">
              ARCHIVE
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-md px-3 py-1.5 text-sm transition-colors duration-150",
                    active
                      ? "bg-surface text-ink font-medium"
                      : "text-ink-secondary hover:text-ink hover:bg-surface/60"
                  )}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-3 -bottom-[17px] h-[2px] bg-accent" />
                  )}
                </Link>
              );
            })}

            {isAdmin && (
              <Link
                href={ROUTES.dashboard.root}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors duration-150",
                  isActive(ROUTES.dashboard.root)
                    ? "bg-accent-soft text-accent font-medium"
                    : "text-ink-secondary hover:text-ink hover:bg-surface/60"
                )}
              >
                <LayoutDashboard className="h-4 w-4 stroke-[1.5]" />
                Dashboard
              </Link>
            )}
          </nav>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                href={ROUTES.backlog}
                className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-ink-secondary hover:text-ink transition-colors"
              >
                <Bookmark className="h-3.5 w-3.5 stroke-[1.5] text-accent" />
                <span>{user.name}</span>
                {isAdmin && (
                  <span className="rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] text-accent">
                    admin
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs text-ink-muted hover:bg-surface hover:text-ink transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 stroke-[1.5]" />
                Keluar
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                href={ROUTES.login}
                className="text-sm text-ink-secondary hover:text-ink transition-colors"
              >
                Masuk
              </Link>
              <Link
                href={ROUTES.register}
                className="inline-flex h-9 items-center rounded-lg bg-ink px-3.5 text-sm font-medium text-canvas hover:bg-ink/90 transition-colors"
              >
                Daftar akun
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink md:hidden"
          aria-label="Buka menu navigasi"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </Container>

      {mobileOpen && (
        <div className="border-b border-line bg-canvas md:hidden">
          <Container className="flex flex-col gap-1 py-4">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm",
                  isActive(item.href)
                    ? "bg-surface text-ink font-medium border-l-2 border-accent"
                    : "text-ink-secondary hover:bg-surface/60 hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            ))}

            {isAdmin && (
              <Link
                href={ROUTES.dashboard.root}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm",
                  isActive(ROUTES.dashboard.root)
                    ? "bg-accent-soft text-accent font-medium"
                    : "text-ink-secondary hover:bg-surface/60"
                )}
              >
                Dashboard Admin
              </Link>
            )}

            <div className="mt-3 border-t border-line pt-3">
              {user ? (
                <div className="flex items-center justify-between px-2">
                  <span className="text-xs text-ink-secondary">
                    Login sebagai <strong className="text-ink">{user.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-md bg-surface px-3 py-1.5 text-xs text-ink"
                  >
                    Keluar
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={ROUTES.login}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-9 items-center justify-center rounded-lg border border-line-strong bg-surface text-sm text-ink"
                  >
                    Masuk
                  </Link>
                  <Link
                    href={ROUTES.register}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-9 items-center justify-center rounded-lg bg-ink text-sm font-medium text-canvas"
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
