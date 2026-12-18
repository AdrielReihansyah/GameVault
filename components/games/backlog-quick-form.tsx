"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bookmark, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import type { PlayStatusType } from "@/types/gamevault";

interface BacklogQuickFormProps {
  gameId: string;
  isAuthenticated: boolean;
  initialEntry: {
    id: string;
    wishlisted: boolean;
    status: PlayStatusType;
    hoursPlayed: number;
    notes: string | null;
  } | null;
}

export function BacklogQuickForm({
  gameId,
  isAuthenticated,
  initialEntry,
}: BacklogQuickFormProps) {
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(initialEntry?.wishlisted ?? true);
  const [status, setStatus] = useState<PlayStatusType>(
    initialEntry?.status ?? "BELUM_DIMAINKAN"
  );
  const [hoursPlayed, setHoursPlayed] = useState(initialEntry?.hoursPlayed ?? 0);
  const [notes, setNotes] = useState(initialEntry?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl border border-line bg-surface p-5">
        <h3 className="font-serif text-lg font-medium text-ink">Simpan ke Backlog & Wishlist</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
          Masuk ke akunmu untuk menandai wishlist, memperbarui status tamat, dan mencatat durasi
          bermain pada game ini.
        </p>
        <Link
          href={ROUTES.login}
          className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-lg bg-ink px-4 text-xs font-medium text-canvas hover:bg-ink/90 transition-colors"
        >
          Masuk untuk menyimpan progres
        </Link>
      </div>
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);

    try {
      const res = await fetch(ROUTES.api.backlogs, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          wishlisted,
          status,
          hoursPlayed: Number(hoursPlayed) || 0,
          notes,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error?.message ?? "Gagal menyimpan progres bermain");
      } else {
        setFeedback("Tersimpan di backlog pribadimu");
        router.refresh();
      }
    } catch {
      setError("Koneksi terputus. Coba simpan kembali.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="rounded-xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-lg font-medium text-ink">Log Bermain Saya</h3>
        <Bookmark
          className={`h-4 w-4 stroke-[1.5] ${wishlisted ? "fill-accent text-accent" : "text-ink-muted"}`}
        />
      </div>

      <div className="mt-4 space-y-3.5">
        <div>
          <label className="block text-xs text-ink-secondary" htmlFor="play-status">
            Status bermain
          </label>
          <select
            id="play-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as PlayStatusType)}
            className="mt-1 h-9 w-full rounded-lg border border-line-strong bg-canvas px-3 text-xs text-ink focus:border-accent focus:outline-none"
          >
            <option value="BELUM_DIMAINKAN">Belum dimainkan</option>
            <option value="SEDANG_DIMAINKAN">Sedang dimainkan</option>
            <option value="TAMAT">Tamat</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-ink-secondary" htmlFor="hours-played">
              Jam bermain
            </label>
            <input
              id="hours-played"
              type="number"
              min={0}
              max={20000}
              value={hoursPlayed}
              onChange={(e) => setHoursPlayed(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-lg border border-line-strong bg-canvas px-3 font-mono text-xs tabular-nums text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <label className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg border border-line bg-canvas px-3 text-xs text-ink">
              <input
                type="checkbox"
                checked={wishlisted}
                onChange={(e) => setWishlisted(e.target.checked)}
                className="accent-accent"
              />
              <span>Wishlist</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs text-ink-secondary" htmlFor="backlog-notes">
            Catatan singkat
          </label>
          <input
            id="backlog-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contoh: Menunggu diskon Steam atau progres chapter"
            className="mt-1 h-9 w-full rounded-lg border border-line-strong bg-canvas px-3 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {error && <p className="mt-3 text-xs text-danger">{error}</p>}
      {feedback && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-status-done">
          <Check className="h-3.5 w-3.5" />
          {feedback}
        </p>
      )}

      <Button type="submit" size="md" className="mt-4 w-full" disabled={saving}>
        {saving ? "Menyimpan..." : initialEntry ? "Perbarui progres" : "Simpan ke backlog"}
      </Button>
    </form>
  );
}
