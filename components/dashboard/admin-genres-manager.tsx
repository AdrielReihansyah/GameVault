"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/routes";

interface GenreItem {
  id: string;
  name: string;
  slug: string;
  _count?: { games: number };
}

const PAGE_SIZE = 6;

export function AdminGenresManager({ genres }: { genres: GenreItem[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return genres;
    return genres.filter(
      (g) => g.name.toLowerCase().includes(q) || g.slug.toLowerCase().includes(q)
    );
  }, [genres, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const url = editingId ? ROUTES.api.genreById(editingId) : ROUTES.api.genres;
    const method = editingId ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error?.details?.[0]?.issue ?? payload?.error?.message ?? "Gagal menyimpan genre");
      } else {
        setName("");
        setEditingId(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: GenreItem) {
    if (!window.confirm(`Hapus genre "${item.name}"?`)) return;
    const res = await fetch(ROUTES.api.genreById(item.id), { method: "DELETE" });
    if (res.ok) {
      if (editingId === item.id) {
        setEditingId(null);
        setName("");
      }
      router.refresh();
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 h-fit rounded-xl border border-line bg-surface p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-medium text-ink">
            {editingId ? "Ubah Genre" : "Tambah Genre"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName("");
              }}
              className="text-xs text-ink-muted hover:text-ink"
            >
              Batal
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs text-ink-secondary">Nama genre</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Tactical RPG"
            className="mt-1 bg-canvas"
            required
          />
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        <Button type="submit" className="w-full" disabled={saving}>
          <Plus className="h-4 w-4" />
          {saving ? "Menyimpan..." : editingId ? "Perbarui genre" : "Simpan genre"}
        </Button>
      </form>

      <div className="lg:col-span-8 rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-lg font-medium text-ink">
            Daftar Genre ({filtered.length})
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari genre"
              className="h-9 bg-canvas pl-9 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 divide-y divide-line">
          {paginated.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-ink">{item.name}</p>
                <p className="font-mono text-[11px] text-ink-muted">
                  /{item.slug} · {item._count?.games ?? 0} game terkait
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(item.id);
                    setName(item.name);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2.5 py-1 text-xs text-ink hover:border-accent cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="inline-flex items-center gap-1 rounded-md border border-danger/30 bg-danger/10 px-2.5 py-1 text-xs text-danger hover:bg-danger hover:text-ink cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Hapus
                </button>
              </div>
            </div>
          ))}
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
    </div>
  );
}
