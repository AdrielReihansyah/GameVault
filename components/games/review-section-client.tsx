"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/routes";
import type { ReviewDto } from "@/types/gamevault";

interface ReviewSectionClientProps {
  gameId: string;
  reviews: ReviewDto[];
  currentUser: {
    id: string;
    name: string;
    role: "admin" | "user";
  } | null;
}

export function ReviewSectionClient({
  gameId,
  reviews,
  currentUser,
}: ReviewSectionClientProps) {
  const router = useRouter();
  const existingUserReview = currentUser
    ? reviews.find((r) => r.userId === currentUser.id)
    : undefined;

  const [rating, setRating] = useState<number>(existingUserReview?.rating ?? 5);
  const [title, setTitle] = useState(existingUserReview?.title ?? "");
  const [content, setContent] = useState(existingUserReview?.content ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(ROUTES.api.reviews, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, rating, title, content }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error?.message ?? "Validasi ulasan gagal");
      } else {
        router.refresh();
      }
    } catch {
      setError("Gagal mengirim ulasan. Periksa koneksi internetmu.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(reviewId: string) {
    const confirmed = window.confirm("Hapus ulasan ini secara permanen?");
    if (!confirmed) return;

    setDeletingId(reviewId);
    try {
      const res = await fetch(ROUTES.api.reviewById(reviewId), { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
        <h3 className="font-serif text-xl font-medium text-ink">
          {existingUserReview ? "Perbarui Ulasanmu" : "Tulis Ulasan Pembaca"}
        </h3>

        {!currentUser ? (
          <p className="mt-2 text-sm text-ink-secondary">
            Silakan{" "}
            <Link href={ROUTES.login} className="text-accent hover:underline">
              masuk ke akunmu
            </Link>{" "}
            untuk memberikan rating dan ulasan pada judul ini.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <span className="block text-xs text-ink-secondary">Skor penilaian</span>
              <div className="mt-1.5 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(num)}
                    className={`flex h-9 w-11 items-center justify-center gap-1 rounded-lg border font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                      rating >= num
                        ? "border-accent bg-accent-soft text-accent font-medium"
                        : "border-line bg-canvas text-ink-muted"
                    }`}
                  >
                    <Star className={`h-3.5 w-3.5 ${rating >= num ? "fill-accent" : ""}`} />
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-ink-secondary" htmlFor="review-title">
                Ringkasan ulasan
              </label>
              <Input
                id="review-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Sistem pertarungan taktis dan eksplorasi memikat"
                className="mt-1 bg-canvas"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-ink-secondary" htmlFor="review-body">
                Ulasan lengkap (minimal 10 karakter)
              </label>
              <textarea
                id="review-body"
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Ceritakan pengalaman bermain, kelebihan mekanik, atau catatan performa..."
                className="mt-1 w-full rounded-lg border border-line-strong bg-canvas p-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                required
              />
            </div>

            {error && <p className="text-xs text-danger">{error}</p>}

            <Button type="submit" disabled={submitting}>
              {submitting
                ? "Mempublikasikan..."
                : existingUserReview
                  ? "Simpan perubahan ulasan"
                  : "Kirim ulasan"}
            </Button>
          </form>
        )}
      </div>

      <div className="space-y-3.5">
        <h3 className="font-serif text-xl font-medium text-ink">
          Ulasan Komunitas ({reviews.length})
        </h3>

        {reviews.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-6 text-sm text-ink-secondary">
            Belum ada ulasan untuk game ini. Jadilah pembaca pertama yang membagikan catatanmu.
          </div>
        ) : (
          reviews.map((rev) => {
            const canDelete =
              currentUser && (currentUser.id === rev.userId || currentUser.role === "admin");

            return (
              <article
                key={rev.id}
                className="rounded-xl border border-line bg-surface p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-accent-soft px-2 py-0.5 font-mono text-xs tabular-nums text-accent">
                        <Star className="h-3 w-3 fill-accent" />
                        {rev.rating}.0
                      </span>
                      <h4 className="font-medium text-ink">{rev.title}</h4>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      Oleh <span className="text-ink-secondary">{rev.user?.name ?? "Pemain"}</span>{" "}
                      ·{" "}
                      <span className="font-mono">
                        {new Date(rev.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </p>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      disabled={deletingId === rev.id}
                      onClick={() => handleDelete(rev.id)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ink-muted hover:bg-danger/15 hover:text-danger transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  )}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{rev.content}</p>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
