export interface SeedPublisher {
  slug: string;
  name: string;
  country: string;
  foundedYear: number;
  website: string;
}

export interface SeedGenre {
  slug: string;
  name: string;
}

export interface SeedGame {
  slug: string;
  title: string;
  description: string;
  coverUrl: string;
  releaseYear: number;
  developer: string;
  platforms: string;
  cheapSharkQuery: string;
  featured: boolean;
  publisherSlug: string;
  genreSlugs: string[];
}

export const INITIAL_PUBLISHERS: SeedPublisher[] = [
  {
    slug: "bandai-namco",
    name: "Bandai Namco Entertainment",
    country: "Jepang",
    foundedYear: 1955,
    website: "https://www.bandainamcoent.com",
  },
  {
    slug: "larian-studios",
    name: "Larian Studios",
    country: "Belgia",
    foundedYear: 1996,
    website: "https://larian.com",
  },
  {
    slug: "cd-projekt",
    name: "CD Projekt",
    country: "Polandia",
    foundedYear: 1994,
    website: "https://www.cdprojekt.com",
  },
  {
    slug: "supergiant-games",
    name: "Supergiant Games",
    country: "Amerika Serikat",
    foundedYear: 2009,
    website: "https://www.supergiantgames.com",
  },
  {
    slug: "capcom",
    name: "Capcom",
    country: "Jepang",
    foundedYear: 1979,
    website: "https://www.capcom.com",
  },
  {
    slug: "team-cherry",
    name: "Team Cherry",
    country: "Australia",
    foundedYear: 2014,
    website: "https://www.teamcherry.com.au",
  },
  {
    slug: "annapurna-interactive",
    name: "Annapurna Interactive",
    country: "Amerika Serikat",
    foundedYear: 2016,
    website: "https://annapurnainteractive.com",
  },
  {
    slug: "sega-atlus",
    name: "SEGA / Atlus",
    country: "Jepang",
    foundedYear: 1960,
    website: "https://atlus.com",
  },
];

export const INITIAL_GENRES: SeedGenre[] = [
  { slug: "action-rpg", name: "Action RPG" },
  { slug: "crpg", name: "CRPG" },
  { slug: "roguelike", name: "Roguelike" },
  { slug: "metroidvania", name: "Metroidvania" },
  { slug: "survival-horror", name: "Survival Horror" },
  { slug: "adventure", name: "Adventure" },
  { slug: "indie", name: "Indie" },
  { slug: "jrpg", name: "JRPG" },
];

export const INITIAL_GAMES: SeedGame[] = [
  {
    slug: "elden-ring",
    title: "Elden Ring",
    description:
      "Eksplorasi dunia terbuka Lands Between yang luas dan penuh rahasia. Menggabungkan pertarungan presisi khas FromSoftware dengan kebebasan merakit build karakter dan urutan bos sesuai gaya bermain.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/library_hero.jpg",
    releaseYear: 2022,
    developer: "FromSoftware",
    platforms: "PC, PS5, PS4, Xbox Series X/S",
    cheapSharkQuery: "Elden Ring",
    featured: true,
    publisherSlug: "bandai-namco",
    genreSlugs: ["action-rpg", "adventure"],
  },
  {
    slug: "baldurs-gate-3",
    title: "Baldur's Gate 3",
    description:
      "RPG berbasis aturan Dungeons & Dragons generasi kelima dengan percabangan cerita mendalam. Setiap lemparan dadu, dialog rekan tim, dan taktik pertarungan giliran membentuk konsekuensi nyata hingga akhir cerita.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/library_hero.jpg",
    releaseYear: 2023,
    developer: "Larian Studios",
    platforms: "PC, PS5, Xbox Series X/S",
    cheapSharkQuery: "Baldur's Gate 3",
    featured: true,
    publisherSlug: "larian-studios",
    genreSlugs: ["crpg", "adventure"],
  },
  {
    slug: "cyberpunk-2077",
    title: "Cyberpunk 2077",
    description:
      "Kisah tentara bayaran V di metropolis Night City yang terobsesi modifikasi sibernetik. Pembaruan 2.0 merombak total pohon keahlian, sistem polisi, serta pertarungan kendaraan yang jauh lebih taktis.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/library_hero.jpg",
    releaseYear: 2020,
    developer: "CD Projekt Red",
    platforms: "PC, PS5, Xbox Series X/S",
    cheapSharkQuery: "Cyberpunk 2077",
    featured: true,
    publisherSlug: "cd-projekt",
    genreSlugs: ["action-rpg"],
  },
  {
    slug: "hades-ii",
    title: "Hades II",
    description:
      "Melinoe bertarung menembus batas dunia bawah menggunakan sihir kuno dan senjata malam untuk menghentikan Titan Kronos. Setiap percobaan pelarian membuka kombinasi Boon baru dan potongan dialog karakter.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1145350/library_hero.jpg",
    releaseYear: 2024,
    developer: "Supergiant Games",
    platforms: "PC",
    cheapSharkQuery: "Hades",
    featured: false,
    publisherSlug: "supergiant-games",
    genreSlugs: ["roguelike", "action-rpg", "indie"],
  },
  {
    slug: "hollow-knight",
    title: "Hollow Knight",
    description:
      "Petualangan dua dimensi melintasi kerajaan serangga kuno Hallownest yang runtuh. Peta labirin saling terhubung dengan animasi gambar tangan tajam dan pertarungan bos yang menuntut ketepatan ritme.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/367520/library_hero.jpg",
    releaseYear: 2017,
    developer: "Team Cherry",
    platforms: "PC, Switch, PS4, Xbox One",
    cheapSharkQuery: "Hollow Knight",
    featured: false,
    publisherSlug: "team-cherry",
    genreSlugs: ["metroidvania", "indie", "adventure"],
  },
  {
    slug: "resident-evil-4",
    title: "Resident Evil 4",
    description:
      "Interpretasi modern misi penyelamatan Leon S. Kennedy di desa terpencil Eropa. Mengimbangkan manajemen amunisi yang tegang, mekanik tangkisan pisau, serta atmosfer horor yang jauh lebih pekat.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/library_hero.jpg",
    releaseYear: 2023,
    developer: "Capcom",
    platforms: "PC, PS5, PS4, Xbox Series X/S",
    cheapSharkQuery: "Resident Evil 4",
    featured: false,
    publisherSlug: "capcom",
    genreSlugs: ["survival-horror", "adventure"],
  },
  {
    slug: "the-witcher-3-wild-hunt",
    title: "The Witcher 3: Wild Hunt",
    description:
      "Perjalanan pemburu monster Geralt dari Rivia mencari Ciri di tengah kecamuk perang benua utara. Dikenal berkat kualitas penulisan kontrak sampingan yang setara dengan alur cerita utamanya.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/292030/library_hero.jpg",
    releaseYear: 2015,
    developer: "CD Projekt Red",
    platforms: "PC, PS5, Switch, Xbox Series X/S",
    cheapSharkQuery: "The Witcher 3",
    featured: false,
    publisherSlug: "cd-projekt",
    genreSlugs: ["action-rpg", "adventure"],
  },
  {
    slug: "metaphor-refantazio",
    title: "Metaphor: ReFantazio",
    description:
      "Turnamen perebutan takhta kerajaan Euchronia dalam balutan fantasi politik dan sistem pertarungan Archetype yang menggabungkan aksi waktu nyata dengan komando berbasis giliran.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2679460/library_hero.jpg",
    releaseYear: 2024,
    developer: "Studio Zero",
    platforms: "PC, PS5, PS4, Xbox Series X/S",
    cheapSharkQuery: "Metaphor ReFantazio",
    featured: true,
    publisherSlug: "sega-atlus",
    genreSlugs: ["jrpg", "adventure"],
  },
  {
    slug: "outer-wilds",
    title: "Outer Wilds",
    description:
      "Misteri tata surya mini yang terjebak dalam putaran waktu 22 menit sebelum matahari meledak. Tidak ada peningkatan level senjata; satu-satunya progres yang bertahan di setiap siklus adalah rasa ingin tahu dan catatanmu.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/753640/library_hero.jpg",
    releaseYear: 2019,
    developer: "Mobius Digital",
    platforms: "PC, PS5, Switch, Xbox Series X/S",
    cheapSharkQuery: "Outer Wilds",
    featured: false,
    publisherSlug: "annapurna-interactive",
    genreSlugs: ["adventure", "indie"],
  },
  {
    slug: "monster-hunter-world",
    title: "Monster Hunter: World",
    description:
      "Ekspedisi perburuan ekosistem raksasa di Dunia Baru bersama hingga tiga rekan tim. Pelajari jejak binatang buas, pahami pola serangan tiap spesies, lalu tempa perlengkapan dari hasil buruan.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/582010/library_hero.jpg",
    releaseYear: 2018,
    developer: "Capcom",
    platforms: "PC, PS4, Xbox One",
    cheapSharkQuery: "Monster Hunter World",
    featured: false,
    publisherSlug: "capcom",
    genreSlugs: ["action-rpg", "adventure"],
  },
  {
    slug: "divinity-original-sin-2",
    title: "Divinity: Original Sin 2",
    description:
      "CRPG taktis di dunia Rivellon tempat elemen api, air, racun, dan listrik saling bereaksi di medan tempur. Bisa dimainkan sendiri maupun kooperatif empat pemain dengan kebebasan penuh.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/435150/library_hero.jpg",
    releaseYear: 2017,
    developer: "Larian Studios",
    platforms: "PC, PS4, Switch, Xbox One",
    cheapSharkQuery: "Divinity Original Sin 2",
    featured: false,
    publisherSlug: "larian-studios",
    genreSlugs: ["crpg", "adventure"],
  },
  {
    slug: "persona-5-royal",
    title: "Persona 5 Royal",
    description:
      "Kehidupan ganda siswa SMA di Tokyo yang menyusup ke istana kognitif orang dewasa korup sebagai Phantom Thieves. Menggabungkan simulasi keseharian sosial dengan pertarungan JRPG penuh gaya.",
    coverUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1687950/library_hero.jpg",
    releaseYear: 2022,
    developer: "P-Studio",
    platforms: "PC, PS5, Switch, Xbox Series X/S",
    cheapSharkQuery: "Persona 5 Royal",
    featured: false,
    publisherSlug: "sega-atlus",
    genreSlugs: ["jrpg"],
  },
];
