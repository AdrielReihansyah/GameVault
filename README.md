# GameVault

Platform arsip katalog game, manajemen wishlist, pelacak progres bermain (*Belum Dimainkan*, *Sedang Dimainkan*, *Tamat*), serta pemantau harga diskon lintas toko digital berbasis CheapShark API.

- Tim    : Tim 5 Anggota (isi nama tim teknologi kalian, misal: `BitForge` / `StackPulse`)
- Live   : https://pw2026-gamevault.vercel.app *(perbarui setelah deploy ke Vercel)*
- Mentor : *(diisi setelah pembagian mentor)*

## Anggota & pembagian fitur

| Nama | NPM | Peran | Fitur yang dipegang |
|------|-----|-------|---------------------|
| Adriel Reihansyah | *(isi NPM)* | Ketua | Autentikasi & Role (`Better Auth`), proteksi route server, layout utama, konfigurasi Prisma/Supabase & deploy Vercel |
| Anggota 1 | *(isi NPM)* | Pemilik Fitur | Katalog Publik: Beranda, daftar game, live search, filter genre, halaman Tentang, halaman 404 custom, & REST API `GET /api/v1/games` |
| Anggota 2 | *(isi NPM)* | Pemilik Fitur | Detail Game, Rating & Ulasan Pembaca (`Review`), REST API `/api/v1/reviews`, serta integrasi API publik CheapShark (Server Component + loading/error) |
| Anggota 3 | *(isi NPM)* | Pemilik Fitur | Wishlist Pribadi & Progres Bermain (`Backlog`: Belum Dimainkan, Sedang Dimainkan, Tamat, durasi jam bermain) & REST API `/api/v1/backlogs` |
| Anggota 4 | *(isi NPM)* | Pemilik Fitur | Dashboard Admin: Statistik ringkasan, CRUD lengkap `Game`, `Genre`, `Publisher` (relasi many-to-many & one-to-many), serta moderasi ulasan pengguna |

## Akun demo (khusus demo, bukan password pribadi)

- Admin : `admin@demo.id` / `DemoAdmin123!`
- User  : `user@demo.id` / `DemoUser123!`

## ERD

![ERD](docs/erd.svg)

```mermaid
erDiagram
    PUBLISHER ||--o{ GAME : publishes
    GAME }o--o{ GENRE : categorized_in
    USER ||--o{ BACKLOG : tracks
    GAME ||--o{ BACKLOG : listed_in
    USER ||--o{ REVIEW : writes
    GAME ||--o{ REVIEW : receives

    PUBLISHER {
        string id PK
        string name
        string slug UK
        string country
        int foundedYear
        string website
    }
    GENRE {
        string id PK
        string name
        string slug UK
    }
    GAME {
        string id PK
        string title
        string slug UK
        string description
        string coverUrl
        int releaseYear
        string developer
        string platforms
        string cheapSharkQuery
        boolean featured
        string publisherId FK
    }
    BACKLOG {
        string id PK
        string userId FK
        string gameId FK
        boolean wishlisted
        enum status
        int hoursPlayed
        string notes
    }
    REVIEW {
        string id PK
        string userId FK
        string gameId FK
        int rating
        string title
        string content
    }
```

## Tech stack & API publik

- **Framework**: Next.js 16 (App Router, Server & Client Components, TypeScript)
- **Styling & UI**: Tailwind CSS v4 dengan sistem desain token kustom (*Archival Editorial*) & ikon Lucide
- **Database & ORM**: PostgreSQL (Supabase) + Prisma ORM v6 (`prisma/migrations` & `prisma/seed.ts`)
- **Autentikasi**: Better Auth (Email & Password, sesi cookie `HttpOnly`, RBAC `admin` dan `user`)
- **API Publik**: [CheapShark API](https://apidocs.cheapshark.com/) untuk mengambil perbandingan harga dan persentase diskon resmi lintas toko PC langsung dari Server Component
- **Testing & Dokumentasi API**: Vitest (`tests/validators.test.ts`) & Koleksi Postman (`docs/postman-collection.json`)

## Cara menjalankan di lokal

1. Clone repository dan instal dependensi:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL`, `DIRECT_URL` (dari Supabase), dan `BETTER_AUTH_SECRET`:
   ```bash
   cp .env.example .env
   ```
3. Jalankan migrasi skema Prisma dan isi data contoh (12 game, 8 genre, 8 publisher, serta akun demo admin & user):
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

## AI Log

| Tanggal | Anggota | Tool | Untuk apa | File / fitur |
|---------|---------|------|-----------|--------------|
| 2026-12-19 | Adriel Reihansyah | Gemini | Konfigurasi skema Prisma relasi M:N & setup Better Auth role | `prisma/schema.prisma`, `lib/auth.ts` |
| 2026-12-19 | Anggota 1 | Gemini | Komponen live search & filter genre katalog publik | `components/games/catalog-explorer.tsx` |
| 2026-12-19 | Anggota 2 | Gemini | Fetching Server Component API publik CheapShark & validasi review | `lib/cheapshark.ts`, `app/api/v1/reviews/route.ts` |
| 2026-12-19 | Anggota 3 | Gemini | Route handler CRUD backlog pengguna dengan validasi kepemilikan | `app/api/v1/backlogs/route.ts` |
| 2026-12-19 | Anggota 4 | Gemini | Tabel CRUD Game, Genre, Publisher dengan pencarian & pagination | `components/dashboard/admin-games-manager.tsx` |

## Fitur eksplorasi yang diklaim

- **Automated test (3 Poin)**: 7 unit test menggunakan Vitest untuk validasi server payload, helper format, dan envelope REST API di `tests/validators.test.ts` (jalankan dengan `npm test`).
