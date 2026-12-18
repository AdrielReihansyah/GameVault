"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/routes";
import type { PublisherDto } from "@/types/gamevault";

const PAGE_SIZE = 6;

export function AdminPublishersManager({ publishers }: { publishers: PublisherDto[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [foundedYear, setFoundedYear] = useState<string>("");
  const [website, setWebsite] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return publishers;
    return publishers.filter(
      (p) => p.name.toLowerCase().includes(q) || p.country.toLowerCase().includes(q)
    );
  }, [publishers, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function resetForm() {
    setEditingId(null);
    setName("");
    setCountry("");
    setFoundedYear("");
    setWebsite("");
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const url = editingId ? ROUTES.api.publisherById(editingId) : ROUTES.api.publishers;
    const method = editingId ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          country,
          foundedYear: foundedYear ? Number(foundedYear) : null,
          website: website || null,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(
          payload?.error?.details?.[0]?.issue ?? payload?.error?.message ?? "Gagal menyimpan publisher"
        );
      } else {
        resetForm();
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(pub: PublisherDto) {
    if (!window.confirm(`Hapus publisher "${pub.name}"?`)) return;
    setError(null);
    const res = await fetch(ROUTES.api.publisherById(pub.id), { method: "DELETE" });
    const payload = await res.json();
    if (!res.ok) {
      setError(payload?.error?.message ?? "Publisher masih memiliki game terkait");
    } else {
      if (editingId === pub.id) resetForm();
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
            {editingId ? "Ubah Publisher" : "Tambah Publisher"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-ink-muted hover:text-ink"
            >
              Batal
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs text-ink-secondary">Nama perusahaan</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Devolver Digital"
            className="mt-1 bg-canvas"
            required
          />
        </div>

        <div>
          <label className="block text-xs text-ink-secondary">Negara asal</label>
          <Input
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Contoh: Amerika Serikat"
            className="mt-1 bg-canvas"
            required
          />
        </div>

        <div>
          <label className="block text-xs text-ink-secondary">Tahun berdiri (opsional)</label>
          <Input
            type="number"
            value={foundedYear}
            onChange={(e) => setFoundedYear(e.target.value)}
            placeholder="2009"
            className="mt-1 bg-canvas font-mono"
          />
        </div>

        <div>
          <label className="block text-xs text-ink-secondary">Situs resmi (opsional)</label>
          <Input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://..."
            className="mt-1 bg-canvas"
          />
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        <Button type="submit" className="w-full" disabled={saving}>
          <Plus className="h-4 w-4" />
          {saving ? "Menyimpan..." : editingId ? "Perbarui publisher" : "Simpan publisher"}
        </Button>
      </form>

      <div className="lg:col-span-8 rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-lg font-medium text-ink">
            Daftar Publisher ({filtered.length})
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama atau negara"
              className="h-9 bg-canvas pl-9 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 divide-y divide-line">
          {paginated.map((pub) => (
            <div key={pub.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium text-ink">{pub.name}</p>
                <p className="text-xs text-ink-muted">
                  {pub.country}
                  {pub.foundedYear ? ` · Berdiri ${pub.foundedYear}` : ""} ·{" "}
                  <span className="font-mono">{pub._count?.games ?? 0} game</span>
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(pub.id);
                    setName(pub.name);
                    setCountry(pub.country);
                    setFoundedYear(pub.foundedYear ? String(pub.foundedYear) : "");
                    setWebsite(pub.website ?? "");
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2.5 py-1 text-xs text-ink hover:border-accent cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(pub)}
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
