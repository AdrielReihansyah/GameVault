"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/routes";
import type { GameDto, GenreDto, PublisherDto } from "@/types/gamevault";

interface AdminGamesManagerProps {
  games: GameDto[];
  genres: GenreDto[];
  publishers: PublisherDto[];
}

const PAGE_SIZE = 6;

export function AdminGamesManager({ games, genres, publishers }: AdminGamesManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [developer, setDeveloper] = useState("");
  const [releaseYear, setReleaseYear] = useState(new Date().getFullYear());
  const [publisherId, setPublisherId] = useState(publishers[0]?.id ?? "");
  const [selectedGenres, setSelectedGenres] = useState<string[]>(
    genres[0] ? [genres[0].id] : []
  );
  const [coverUrl, setCoverUrl] = useState(
    "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/library_hero.jpg"
  );
  const [platforms, setPlatforms] = useState("PC, PS5, Xbox Series X");
  const [cheapSharkQuery, setCheapSharkQuery] = useState("");
  const [featured, setFeatured] = useState(false);
  const [description, setDescription] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.developer.toLowerCase().includes(q) ||
        g.publisher.name.toLowerCase().includes(q)
    );
  }, [games, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setDeveloper("");
    setReleaseYear(new Date().getFullYear());
    setPublisherId(publishers[0]?.id ?? "");
    setSelectedGenres(genres[0] ? [genres[0].id] : []);
    setCoverUrl(
      "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/library_hero.jpg"
    );
    setPlatforms("PC, PS5, Xbox Series X");
    setCheapSharkQuery("");
    setFeatured(false);
    setDescription("");
    setError(null);
  }

  function startEdit(game: GameDto) {
    setEditingId(game.id);
    setTitle(game.title);
    setDeveloper(game.developer);
    setReleaseYear(game.releaseYear);
    setPublisherId(game.publisherId);
    setSelectedGenres(game.genres.map((g) => g.id));
    setCoverUrl(game.coverUrl);
    setPlatforms(game.platforms);
    setCheapSharkQuery(game.cheapSharkQuery ?? game.title);
    setFeatured(game.featured);
    setDescription(game.description);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleGenre(id: string) {
    setSelectedGenres((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const url = editingId ? ROUTES.api.gameById(editingId) : ROUTES.api.games;
    const method = editingId ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          developer,
          releaseYear: Number(releaseYear),
          publisherId,
          genreIds: selectedGenres,
          coverUrl,
          platforms,
          cheapSharkQuery: cheapSharkQuery || title,
          featured,
          description,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        const detailMsg = payload?.error?.details?.[0]?.issue;
        setError(detailMsg || payload?.error?.message || "Gagal menyimpan data game");
      } else {
        resetForm();
        router.refresh();
      }
    } catch {
      setError("Koneksi ke server terputus saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(game: GameDto) {
    if (!window.confirm(`Hapus game "${game.title}" beserta seluruh data ulasannya?`)) return;
    const res = await fetch(ROUTES.api.gameById(game.id), { method: "DELETE" });
    if (res.ok) {
      if (editingId === game.id) resetForm();
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-line bg-surface p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-medium text-ink">
            {editingId ? "Ubah Data Game" : "Tambah Game Baru"}
          </h2>
          {editingId && (
            <Button type="button" variant="ghost" size="sm" onClick={resetForm}>
              Batal edit
            </Button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs text-ink-secondary">Judul game</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Chrono Trigger"
              className="mt-1 bg-canvas"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-ink-secondary">Developer</label>
            <Input
              value={developer}
              onChange={(e) => setDeveloper(e.target.value)}
              placeholder="Contoh: SquareSoft"
              className="mt-1 bg-canvas"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-ink-secondary">Publisher (Relasi)</label>
            <select
              value={publisherId}
              onChange={(e) => setPublisherId(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-line-strong bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
              required
            >
              <option value="" disabled>
                Pilih publisher
              </option>
              {publishers.map((pub) => (
                <option key={pub.id} value={pub.id}>
                  {pub.name} ({pub.country})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-ink-secondary">Tahun rilis</label>
            <Input
              type="number"
              min={1970}
              max={2030}
              value={releaseYear}
              onChange={(e) => setReleaseYear(Number(e.target.value))}
              className="mt-1 bg-canvas font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-ink-secondary">URL gambar sampul</label>
            <Input
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 bg-canvas"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-ink-secondary">Platform</label>
            <Input
              value={platforms}
              onChange={(e) => setPlatforms(e.target.value)}
              placeholder="PC, PS5, Switch"
              className="mt-1 bg-canvas"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs text-ink-secondary">
            Genre (Relasi Many-to-Many · pilih minimal 1)
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {genres.map((genre) => {
              const checked = selectedGenres.includes(genre.id);
              return (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => toggleGenre(genre.id)}
                  className={`rounded-md px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                    checked
                      ? "bg-accent text-ink font-medium"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {genre.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-8">
            <label className="block text-xs text-ink-secondary">
              Kata kunci pencarian diskon CheapShark
            </label>
            <Input
              value={cheapSharkQuery}
              onChange={(e) => setCheapSharkQuery(e.target.value)}
              placeholder="Kosongkan untuk memakai judul game"
              className="mt-1 bg-canvas"
            />
          </div>
          <div className="sm:col-span-4 flex items-end">
            <label className="flex h-10 w-full cursor-pointer items-center gap-2 rounded-lg border border-line bg-canvas px-3 text-xs text-ink">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-accent"
              />
              <span>Tampilkan di sorotan beranda</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs text-ink-secondary">
            Deskripsi game (minimal 20 karakter)
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tuliskan sinopsis dan daya tarik utama mekanik permainan..."
            className="mt-1 w-full rounded-lg border border-line-strong bg-canvas p-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            required
          />
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        <Button type="submit" disabled={saving}>
          <Plus className="h-4 w-4" />
          {saving ? "Menyimpan..." : editingId ? "Simpan perubahan" : "Tambahkan ke katalog"}
        </Button>
      </form>

      <div className="rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-lg font-medium text-ink">
            Daftar Game ({filtered.length})
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari di tabel game"
              className="h-9 bg-canvas pl-9 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line text-ink-muted">
              <tr>
                <th className="py-2.5 pr-4 font-medium">Judul</th>
                <th className="py-2.5 px-3 font-medium">Publisher</th>
                <th className="py-2.5 px-3 font-medium">Genre</th>
                <th className="py-2.5 px-3 font-medium">Tahun</th>
                <th className="py-2.5 pl-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {paginated.map((game) => (
                <tr key={game.id} className="hover:bg-elevated/40">
                  <td className="py-3 pr-4">
                    <div className="font-medium text-ink">{game.title}</div>
                    <div className="text-[11px] text-ink-muted">{game.developer}</div>
                  </td>
                  <td className="py-3 px-3 text-ink-secondary">{game.publisher.name}</td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap gap-1">
                      {game.genres.map((g) => (
                        <span
                          key={g.id}
                          className="rounded border border-line bg-canvas px-1.5 py-0.5 text-[10px] text-ink-secondary"
                        >
                          {g.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono tabular-nums text-ink-secondary">
                    {game.releaseYear}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(game)}
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2.5 py-1 text-ink hover:border-accent cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(game)}
                        className="inline-flex items-center gap-1 rounded-md border border-danger/30 bg-danger/10 px-2.5 py-1 text-danger hover:bg-danger hover:text-ink cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-ink-muted">
                    Tidak ada game yang cocok dengan pencarian tabel.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-xs text-ink-secondary">
          <span>
            Halaman <strong className="font-mono text-ink">{safePage}</strong> dari{" "}
            <strong className="font-mono text-ink">{totalPages}</strong>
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
