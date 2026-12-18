"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import { ROUTES } from "@/lib/routes";
import { cn, formatPlayStatus } from "@/lib/utils";
import type { BacklogDto, PlayStatusType } from "@/types/gamevault";

export function BacklogBoardClient({ initialItems }: { initialItems: BacklogDto[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"ALL" | "WISHLIST" | PlayStatusType>("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = initialItems.filter((item) => {
    if (tab === "ALL") return true;
    if (tab === "WISHLIST") return item.wishlisted;
    return item.status === tab;
  });

  async function updateEntry(
    id: string,
    patch: Partial<{ status: PlayStatusType; wishlisted: boolean; hoursPlayed: number }>
  ) {
    setBusyId(id);
    try {
      const res = await fetch(ROUTES.api.backlogById(id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function removeEntry(id: string, title: string) {
    if (!window.confirm(`Hapus "${title}" dari backlog dan wishlist pribadimu?`)) return;
    setBusyId(id);
    try {
      const res = await fetch(ROUTES.api.backlogById(id), { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  const counts = {
    all: initialItems.length,
    wishlist: initialItems.filter((i) => i.wishlisted).length,
    unplayed: initialItems.filter((i) => i.status === "BELUM_DIMAINKAN").length,
    playing: initialItems.filter((i) => i.status === "SEDANG_DIMAINKAN").length,
    completed: initialItems.filter((i) => i.status === "TAMAT").length,
    hours: initialItems.reduce((sum, i) => sum + i.hoursPlayed, 0),
  };

  const tabs: Array<{ key: "ALL" | "WISHLIST" | PlayStatusType; label: string; count: number }> = [
    { key: "ALL", label: "Semua koleksi", count: counts.all },
    { key: "WISHLIST", label: "Wishlist", count: counts.wishlist },
    { key: "SEDANG_DIMAINKAN", label: "Sedang dimainkan", count: counts.playing },
    { key: "BELUM_DIMAINKAN", label: "Belum dimainkan", count: counts.unplayed },
    { key: "TAMAT", label: "Tamat", count: counts.completed },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs text-ink-muted">Total judul tercatat</div>
          <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink">
            {counts.all}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs text-ink-muted">Sedang dimainkan</div>
          <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-status-playing">
            {counts.playing}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs text-ink-muted">Sudah tamat</div>
          <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-status-done">
            {counts.completed}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs text-ink-muted">Akumulasi durasi</div>
          <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink">
            {counts.hours} <span className="text-xs text-ink-muted">jam</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-line pb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "rounded-lg px-3.5 py-1.5 text-xs transition-colors cursor-pointer",
              tab === t.key
                ? "bg-ink text-canvas font-medium"
                : "border border-line bg-surface text-ink-secondary hover:text-ink"
            )}
          >
            {t.label} <span className="ml-1 font-mono tabular-nums">({t.count})</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface p-10 text-center">
          <h3 className="font-serif text-lg font-medium text-ink">
            Belum ada game pada kategori ini
          </h3>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Buka katalog game dan tambahkan judul yang sedang kamu incar atau mainkan.
          </p>
          <Link
            href={ROUTES.games}
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-ink px-4 text-xs font-medium text-canvas"
          >
            Cari game di katalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col justify-between rounded-xl border border-line bg-surface p-4 sm:p-5"
            >
              <div className="flex gap-4">
                <Link
                  href={ROUTES.gameDetail(entry.game.slug)}
                  className="h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-line bg-elevated"
                >
                  <img
                    src={entry.game.coverUrl}
                    alt={entry.game.title}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={ROUTES.gameDetail(entry.game.slug)}
                      className="truncate font-serif text-lg font-medium text-ink hover:text-accent transition-colors"
                    >
                      {entry.game.title}
                    </Link>

                    <button
                      type="button"
                      disabled={busyId === entry.id}
                      onClick={() =>
                        updateEntry(entry.id, { wishlisted: !entry.wishlisted })
                      }
                      title="Ubah status wishlist"
                      className="shrink-0 rounded-md p-1 text-ink-muted hover:bg-elevated hover:text-ink cursor-pointer"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          entry.wishlisted ? "fill-accent text-accent" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-xs text-ink-muted">
                    {entry.game.developer} · {entry.game.releaseYear}
                  </p>

                  {entry.notes && (
                    <p className="mt-2 line-clamp-2 text-xs text-ink-secondary">
                      “{entry.notes}”
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      entry.status === "TAMAT"
                        ? "bg-status-done"
                        : entry.status === "SEDANG_DIMAINKAN"
                          ? "bg-status-playing"
                          : "bg-status-queue"
                    )}
                  />
                  <select
                    aria-label={`Ubah status ${entry.game.title}`}
                    disabled={busyId === entry.id}
                    value={entry.status}
                    onChange={(e) =>
                      updateEntry(entry.id, { status: e.target.value as PlayStatusType })
                    }
                    className="h-8 rounded-md border border-line-strong bg-canvas px-2.5 text-xs text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="BELUM_DIMAINKAN">{formatPlayStatus("BELUM_DIMAINKAN")}</option>
                    <option value="SEDANG_DIMAINKAN">{formatPlayStatus("SEDANG_DIMAINKAN")}</option>
                    <option value="TAMAT">{formatPlayStatus("TAMAT")}</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs tabular-nums text-ink-secondary">
                    {entry.hoursPlayed} jam
                  </span>
                  <button
                    type="button"
                    disabled={busyId === entry.id}
                    onClick={() => removeEntry(entry.id, entry.game.title)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ink-muted hover:bg-danger/15 hover:text-danger transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
