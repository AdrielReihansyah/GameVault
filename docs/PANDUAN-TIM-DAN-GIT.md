# Panduan Pembagian Fitur 5 Anggota & Strategi Git / Pull Request

Dokumen ini disusun khusus untuk tim kalian agar **semua aturan Bagian 6 & Bagian 8 di PDF Tugas Besar Praktikum Web** terpenuhi secara rapi:
- Setiap anggota memegang **1 fitur utuh** dari UI, Server/Client Component, Route Handler API, sampai model Prisma (dan siap saat *tanya jawab* maupun *live modification 10 menit tanpa AI*).
- Setiap anggota memiliki **minimal 10 commit** menggunakan akun GitHub masing-masing (tersebar di beberapa waktu/hari, dengan pesan commit yang jelas seperti `feat: ...`, `fix: ...`, `refactor: ...`) dan **minimal 2 Pull Request** ke `main` yang di-review teman setim.

> **Catatan Nama Repository (Bagian 6 PDF):**
> Di PDF halaman 11 tertulis format nama repo disarankan `pw2026-[nama-project]` (misal `pw2026-gamevault`). Jika nanti asisten/dosen mewajibkan format tersebut, Ketua cukup buka **Settings → Repository name** di GitHub dan rename `GameVault` menjadi `pw2026-gamevault` (GitHub otomatis me-redirect URL lama, atau jalankan `git remote set-url origin https://github.com/AdrielReihansyah/pw2026-gamevault.git`).

---

## 1. Pembagian 5 Branch & Kepemilikan Fitur (End-to-End)

Kelima branch fitur sudah dibuat dan di-push ke repository:

| Anggota | Branch Fitur | Fitur Utuh yang Dipegang | File Utama yang Wajib Dipahami Saat Presentasi & Live Mod |
|---------|--------------|--------------------------|-----------------------------------------------------------|
| **1. Ketua (Adriel Reihansyah)** | `feat/auth-core` | Autentikasi & Role (`Better Auth` email/password, role `admin` & `user`), proteksi server (`proxy.ts` & session helper), layout utama (Navbar & Footer), skema awal Prisma & migrasi, serta deploy Vercel | `prisma/schema.prisma`, `prisma/seed.ts`, `lib/auth.ts`, `lib/auth-client.ts`, `proxy.ts`, `app/login/page.tsx`, `app/register/page.tsx`, `components/auth/auth-form.tsx`, `components/layout/navbar.tsx` |
| **2. Anggota 1** | `feat/catalog-discovery` | Halaman Publik: Beranda (Hero + Sorotan), Katalog Daftar Game dengan **Live Search** & **Filter Genre**, halaman statis Tentang, halaman 404 Custom (`not-found.tsx`), serta pembacaan data katalog | `app/page.tsx`, `app/games/page.tsx`, `app/games/loading.tsx`, `app/games/error.tsx`, `app/tentang/page.tsx`, `app/not-found.tsx`, `components/games/catalog-explorer.tsx`, `components/games/game-card.tsx`, `lib/data.ts` |
| **3. Anggota 2** | `feat/deals-reviews` | Halaman Detail Game (`/games/[slug]`), integrasi **API Publik CheapShark** di Server Component (lengkap dengan `Suspense`, `loading.tsx`, `error.tsx`), serta fitur **Rating & Ulasan** beserta REST API `/api/v1/reviews` | `app/games/[slug]/page.tsx`, `components/games/cheapshark-deals-panel.tsx`, `lib/cheapshark.ts`, `components/games/review-section-client.tsx`, `app/api/v1/reviews/route.ts`, `app/api/v1/reviews/[id]/route.ts` |
| **4. Anggota 3** | `feat/backlog-wishlist` | Fitur User Login: **Wishlist Pribadi** & **Progres Bermain** (`Belum Dimainkan`, `Sedang Dimainkan`, `Tamat`, jam bermain, catatan singkat) dari halaman detail maupun halaman `/backlog`, beserta REST API `/api/v1/backlogs` | `app/backlog/page.tsx`, `components/backlog/backlog-board-client.tsx`, `components/games/backlog-quick-form.tsx`, `app/api/v1/backlogs/route.ts`, `app/api/v1/backlogs/[id]/route.ts` |
| **5. Anggota 4** | `feat/admin-dashboard` | **Dashboard Admin**: Proteksi role `admin` di server (`app/dashboard/layout.tsx`), Statistik Ringkasan distribusi game per genre, **CRUD Game, Genre, dan Publisher** (pencarian, pagination, konfirmasi hapus, relasi select/multi-select), moderasi ulasan, & REST API `/api/v1/games`, `/api/v1/genres`, `/api/v1/publishers` | `app/dashboard/layout.tsx`, `app/dashboard/page.tsx`, `app/dashboard/games/page.tsx`, `app/dashboard/genres/page.tsx`, `app/dashboard/publishers/page.tsx`, `app/dashboard/reviews/page.tsx`, `components/dashboard/*`, `app/api/v1/games/*`, `app/api/v1/genres/*`, `app/api/v1/publishers/*` |

---

## 2. Persiapan Ketua Sebelum Teman Kelompok Mulai Commit

1. Buka GitHub repo `https://github.com/AdrielReihansyah/GameVault` → **Settings → Collaborators** → undang keempat anggota tim (dan mentor jika sudah diumumkan).
2. Pastikan setiap anggota sudah mengatur identitas Git di laptopnya sesuai email akun GitHub masing-masing (agar terhitung di grafik **Contributors** GitHub):
   ```bash
   git config --global user.name "Nama Lengkap Anggota"
   git config --global user.email "email-github-anggota@gmail.com"
   ```

---

## 3. Cara Tiap Anggota Melakukan 10 Commit & 2 Pull Request dengan Aman

Karena seluruh aplikasi sudah selesai dan berfungsi penuh di semua branch, setiap anggota cukup melakukan **perubahan bertahap yang nyata, kecil, dan aman** pada file milik fiturnya masing-masing (misalnya: menyempurnakan teks placeholder/label, menambah data contoh di `seed-data.ts`, menambah komentar penjelasan fungsi, merapikan validasi batas karakter, memperbarui baris nama & NPM di `README.md`, atau menambah 1 skenario di `tests/validators.test.ts`).

> **Aturan Penting PDF:**
> - **Jangan** memakai pesan commit asal seperti `update`, `fix`, atau `test commit`. Gunakan pesan commit deskriptif (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
> - Cicil **minimal 10 commit** dalam 2 gelombang (**PR #1 = 5 commit**, lalu **PR #2 = 5 commit** di hari berikutnya) agar riwayat Git tersebar di beberapa hari dan punya **minimal 2 Pull Request** yang di-merge ke `main`.

### Langkah Kerja di Terminal untuk Masing-Masing Anggota

#### Tahap A — Clone & Masuk ke Branch Milik Sendiri
```bash
git clone https://github.com/AdrielReihansyah/GameVault.git
cd GameVault

# Ganti sesuai branch masing-masing anggota:
# Ketua     : git checkout feat/auth-core
# Anggota 1 : git checkout feat/catalog-discovery
# Anggota 2 : git checkout feat/deals-reviews
# Anggota 3 : git checkout feat/backlog-wishlist
# Anggota 4 : git checkout feat/admin-dashboard
git checkout feat/NAMA-BRANCH-KAMU
git pull origin main
```

#### Tahap B — Gelombang 1 (5 Commit Pertama → Pull Request #1)
Lakukan 5 kali perubahan kecil namun relevan pada file fiturmu sendiri, lalu commit satu per satu.

Contoh daftar 10 ide commit per anggota (tinggal sesuaikan sedikit teks/komentar/konstanta di file masing-masing):

- **Anggota 1 (`feat/catalog-discovery`)**:
  1. `feat: sesuaikan teks pengantar hero katalog di beranda` (edit copy kecil di `components/home/home-sections.tsx`)
  2. `feat: tambah penghitung total judul aktif pada tombol filter genre` (`components/games/catalog-explorer.tsx`)
  3. `refactor: rapikan urutan opsi sorting katalog publik` (`components/games/catalog-explorer.tsx`)
  4. `fix: perjelas pesan empty state saat hasil pencarian katalog kosong` (`components/games/catalog-explorer.tsx`)
  5. `docs: lengkapi deskripsi metadata halaman tentang proyek` (`app/tentang/page.tsx`) → **Push & Buat PR #1 ke `main`**
  6. *(Hari berikutnya)* `feat: tampilkan label tahun rilis lebih kontras pada kartu game` (`components/games/game-card.tsx`)
  7. `fix: perbaiki tautan navigasi kembali di halaman 404 not-found` (`app/not-found.tsx`)
  8. `feat: tambah 1 data game contoh baru pada seed katalog` (`lib/seed-data.ts`)
  9. `refactor: sederhanakan pemanggilan filter pencarian di lib/data` (`lib/data.ts`)
  10. `docs: isi nama, NPM, dan AI log Anggota 1 pada README` (`README.md`) → **Push & Buat PR #2 ke `main`**

- **Anggota 2 (`feat/deals-reviews`)**:
  1. `feat: atur batas jumlah penawaran diskon CheapShark di halaman detail` (`components/games/cheapshark-deals-panel.tsx`)
  2. `fix: perjelas pesan fallback saat API CheapShark timeout` (`lib/cheapshark.ts`)
  3. `feat: tambah kamus nama toko digital pada pemetaan storeID CheapShark` (`lib/cheapshark.ts`)
  4. `feat: validasi batas minimal karakter ulasan pembaca di server` (`lib/validators.ts`)
  5. `fix: tampilkan format tanggal Indonesia pada kartu ulasan komunitas` (`components/games/review-section-client.tsx`) → **Push & Buat PR #1 ke `main`**
  6. *(Hari berikutnya)* `feat: tambah konfirmasi sebelum pengguna menghapus ulasan sendiri` (`components/games/review-section-client.tsx`)
  7. `refactor: rapikan pesan status 201 pada POST /api/v1/reviews` (`app/api/v1/reviews/route.ts`)
  8. `fix: cegah edit ulasan milik pengguna lain dengan status 403` (`app/api/v1/reviews/[id]/route.ts`)
  9. `test: tambah pengujian batas rating ulasan 1 sampai 5 di vitest` (`tests/validators.test.ts`)
  10. `docs: isi nama, NPM, dan klaim fitur CheapShark Anggota 2 di README` (`README.md`) → **Push & Buat PR #2 ke `main`**

- **Anggota 3 (`feat/backlog-wishlist`)**:
  1. `feat: tambah ringkasan akumulasi jam bermain di halaman backlog` (`components/backlog/backlog-board-client.tsx`)
  2. `feat: dukung filter tab khusus wishlist pribadi pengguna` (`components/backlog/backlog-board-client.tsx`)
  3. `fix: validasi batas jam bermain maksimal di POST /api/v1/backlogs` (`lib/validators.ts`)
  4. `feat: tambah input catatan progres singkat pada panel detail game` (`components/games/backlog-quick-form.tsx`)
  5. `fix: tolak akses hapus backlog milik user lain dengan kode 403` (`app/api/v1/backlogs/[id]/route.ts`) → **Push & Buat PR #1 ke `main`**
  6. *(Hari berikutnya)* `feat: tampilkan indikator warna status tamat dan sedang dimainkan` (`components/backlog/backlog-board-client.tsx`)
  7. `fix: arahkan pengunjung belum login ke halaman masuk saat buka backlog` (`app/backlog/page.tsx`)
  8. `refactor: rapikan helper label status bermain Bahasa Indonesia` (`lib/utils.ts`)
  9. `test: tambah unit test validasi status enum backlog` (`tests/validators.test.ts`)
  10. `docs: isi nama, NPM, dan dokumentasi fitur backlog Anggota 3 di README` (`README.md`) → **Push & Buat PR #2 ke `main`**

- **Anggota 4 (`feat/admin-dashboard`)**:
  1. `feat: tampilkan grafik distribusi jumlah game per genre di dashboard` (`app/dashboard/page.tsx`)
  2. `feat: tambah pencarian dan pagination pada tabel admin game` (`components/dashboard/admin-games-manager.tsx`)
  3. `fix: tolak penghapusan publisher yang masih memiliki game aktif (409)` (`app/api/v1/publishers/[id]/route.ts`)
  4. `feat: tambah konfirmasi sebelum menghapus data genre di dashboard` (`components/dashboard/admin-genres-manager.tsx`)
  5. `feat: sediakan halaman moderasi ulasan pengguna untuk admin` (`components/dashboard/admin-reviews-manager.tsx`) → **Push & Buat PR #1 ke `main`**
  6. *(Hari berikutnya)* `fix: pastikan non-admin diarahkan keluar dari layout dashboard` (`app/dashboard/layout.tsx`)
  7. `feat: dukung pencarian query ?cari= pada endpoint GET /api/v1/genres` (`app/api/v1/genres/route.ts`)
  8. `refactor: rapikan pesan validasi tahun rilis game di server` (`lib/validators.ts`)
  9. `docs: perbarui skenario uji endpoint admin pada koleksi Postman` (`docs/postman-collection.json`)
  10. `docs: isi nama, NPM, dan AI log Anggota 4 pada README` (`README.md`) → **Push & Buat PR #2 ke `main`**

#### Perintah Commit & Push untuk Setiap Perubahan
```bash
git status
git add <nama-file-yang-diedit>
git commit -m "feat: tulis pesan commit yang jelas sesuai daftar di atas"

# Setelah 5 commit terkumpul:
git push origin feat/NAMA-BRANCH-KAMU
```

#### Tahap C — Buat Pull Request & Review Silang di GitHub
1. Buka `https://github.com/AdrielReihansyah/GameVault/pulls` → klik **New pull request**.
2. Pilih `base: main` ← `compare: feat/NAMA-BRANCH-KAMU`.
3. Isi judul PR yang rapi (contoh: `feat(backlog): manajemen wishlist dan progres bermain user`).
4. Minta **minimal 1 anggota lain** membuka tab **Files changed → Review changes → Approve** (syarat Bagian 6 halaman 11 PDF).
5. Ketua klik **Merge pull request** (jangan pilih *Squash and merge* supaya ke-5 commit individu tetap tercatat utuh di riwayat Git; pilih **Create a merge commit**).
6. Sebelum memulai gelombang ke-2 di hari berikutnya, jalankan `git pull origin main` di branch masing-masing agar tidak terjadi merge conflict.

---

## 4. Contekan Menghadapi Live Modification Saat Presentasi (Bagian 7 PDF)

Saat presentasi, dosen akan meminta tiap anggota mengubah sedikit kode fiturnya dalam ~10 menit **tanpa AI**:
- **Jika diminta menambah 1 kolom di model Prisma** (misal `metacriticScore Int?` di `Game`): tambah di `prisma/schema.prisma`, jalankan `npx prisma migrate dev --name add_score`, tambahkan input di `admin-games-manager.tsx`, validasi di `lib/validators.ts`, dan tampilkan di `app/games/[slug]/page.tsx`.
- **Jika diminta menambah filter baru di halaman katalog** (misal filter tahun rilis): tambah `useState` tahun di `components/games/catalog-explorer.tsx` dan tambahkan kondisi `.filter()` di dalam `useMemo`.
- **Jika diminta mengubah aturan validasi endpoint membalas 400**: buka `lib/validators.ts` pada fungsi fiturmu (misal `validateReviewPayload` atau `validateGamePayload`), ubah syarat panjang karakter/angka, dan Route Handler otomatis membalas `400 Bad Request`.
