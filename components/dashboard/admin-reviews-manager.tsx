"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/routes";
import type { ReviewDto } from "@/types/gamevault";

const PAGE_SIZE = 6;

export function AdminReviewsManager({ reviews }: { reviews: ReviewDto[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.content.toLowerCase().includes(q) ||
        (r.game?.title ?? "").toLowerCase().includes(q) ||
        (r.user?.name ?? "").toLowerCase().includes(q)
    );
  }, [reviews, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  async function handleDelete(rev: ReviewDto) {
    if (!window.confirm(`Hapus ulasan "${rev.title}" oleh ${rev.user?.name ?? "pengguna"}?`)) {
      return;
    }

    setDeletingId(rev.id);
    try {
      const res = await fetch(ROUTES.api.reviewById(rev.id), { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg font-medium text-ink">
            Moderasi Ulasan Pengguna ({filtered.length})
          </h2>
          <p className="text-xs text-ink-muted">
            Tinjau dan hapus ulasan komunitas yang mengandung spam atau melanggar ketentuan.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari judul game, penulis, atau isi"
            className="h-9 bg-canvas pl-9 text-xs"
          />
        </div>
      </div>

      <div className="mt-5 divide-y divide-line">
        {paginated.map((rev) => (
          <div key={rev.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-start">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-accent-soft px-2 py-0.5 font-mono text-xs tabular-nums text-accent">
                  <Star className="h-3 w-3 fill-accent" />
                  {rev.rating}.0
                </span>
                <span className="text-sm font-medium text-ink">{rev.title}</span>
                {rev.game && (
                  <Link
                    href={ROUTES.gameDetail(rev.game.slug)}
                    className="rounded border border-line bg-canvas px-2 py-0.5 text-[11px] text-ink-secondary hover:text-accent"
                  >
                    {rev.game.title}
                  </Link>
                )}
              </div>
              <p className="text-xs leading-relaxed text-ink-secondary">{rev.content}</p>
              <p className="text-[11px] text-ink-muted">
                Penulis: {rev.user?.name ?? "User"} ·{" "}
                <span className="font-mono">
                  {new Date(rev.createdAt).toLocaleDateString("id-ID")}
                </span>
              </p>
            </div>

            <button
              type="button"
              disabled={deletingId === rev.id}
              onClick={() => handleDelete(rev)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-danger/30 bg-danger/10 px-3 py-1.5 text-xs text-danger hover:bg-danger hover:text-ink transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus ulasan
            </button>
          </div>
        ))}

        {paginated.length === 0 && (
          <p className="py-8 text-center text-xs text-ink-muted">
            Tidak ada ulasan yang ditemukan.
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-xs text-ink-secondary">
        <span>
          Halaman <strong className="font-mono text-ink">{safePage}</strong> / {totalPages}
        </span>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Sebelumnya
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Berikutnya
          </Button>
        </div>
      </div>
    </div>
  );
}
