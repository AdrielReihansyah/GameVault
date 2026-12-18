"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Gamepad2, Tags, Building2, MessageSquareText } from "lucide-react";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { href: ROUTES.dashboard.root, label: "Ringkasan", icon: BarChart3, exact: true },
  { href: ROUTES.dashboard.games, label: "Kelola Game", icon: Gamepad2, exact: false },
  { href: ROUTES.dashboard.genres, label: "Kelola Genre", icon: Tags, exact: false },
  { href: ROUTES.dashboard.publishers, label: "Kelola Publisher", icon: Building2, exact: false },
  { href: ROUTES.dashboard.reviews, label: "Moderasi Ulasan", icon: MessageSquareText, exact: false },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-1.5 border-b border-line pb-4" aria-label="Menu dashboard admin">
      {ADMIN_LINKS.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs transition-colors",
              active
                ? "bg-ink text-canvas font-medium"
                : "border border-line bg-surface text-ink-secondary hover:text-ink hover:bg-elevated"
            )}
          >
            <Icon className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
