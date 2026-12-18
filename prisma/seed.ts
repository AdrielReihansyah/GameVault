import { PrismaClient, PlayStatus } from "@prisma/client";
import { auth } from "../lib/auth";
import { INITIAL_GAMES, INITIAL_GENRES, INITIAL_PUBLISHERS } from "../lib/seed-data";

const prisma = new PrismaClient();

async function ensureDemoUser(name: string, email: string, password: string, role: "admin" | "user") {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return prisma.user.update({
      where: { id: existing.id },
      data: { role, name },
    });
  }

  await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
    },
  });

  const created = await prisma.user.findUniqueOrThrow({ where: { email } });
  return prisma.user.update({
    where: { id: created.id },
    data: { role, emailVerified: true },
  });
}

async function main() {
  console.log("Seeding GameVault database...");

  // 1. Seed Demo Accounts (Admin & User) via Better Auth password hasher
  const admin = await ensureDemoUser("Admin GameVault", "admin@demo.id", "DemoAdmin123!", "admin");
  const demoUser = await ensureDemoUser("Raka Pratama", "user@demo.id", "DemoUser123!", "user");

  // 2. Seed Publishers
  const publisherMap = new Map<string, string>();
  for (const pub of INITIAL_PUBLISHERS) {
    const saved = await prisma.publisher.upsert({
      where: { slug: pub.slug },
      update: {
        name: pub.name,
        country: pub.country,
        foundedYear: pub.foundedYear,
        website: pub.website,
      },
      create: pub,
    });
    publisherMap.set(pub.slug, saved.id);
  }

  // 3. Seed Genres
  const genreMap = new Map<string, string>();
  for (const genre of INITIAL_GENRES) {
    const saved = await prisma.genre.upsert({
      where: { slug: genre.slug },
      update: { name: genre.name },
      create: genre,
    });
    genreMap.set(genre.slug, saved.id);
  }

  // 4. Seed 12 Games with Many-to-Many Genres
  const gameMap = new Map<string, string>();
  for (const game of INITIAL_GAMES) {
    const publisherId = publisherMap.get(game.publisherSlug);
    if (!publisherId) continue;

    const genreConnections = game.genreSlugs
      .map((slug) => genreMap.get(slug))
      .filter((id): id is string => Boolean(id))
      .map((id) => ({ id }));

    const saved = await prisma.game.upsert({
      where: { slug: game.slug },
      update: {
        title: game.title,
        description: game.description,
        coverUrl: game.coverUrl,
        releaseYear: game.releaseYear,
        developer: game.developer,
        platforms: game.platforms,
        cheapSharkQuery: game.cheapSharkQuery,
        featured: game.featured,
        publisherId,
        genres: {
          set: genreConnections,
        },
      },
      create: {
        slug: game.slug,
        title: game.title,
        description: game.description,
        coverUrl: game.coverUrl,
        releaseYear: game.releaseYear,
        developer: game.developer,
        platforms: game.platforms,
        cheapSharkQuery: game.cheapSharkQuery,
        featured: game.featured,
        publisherId,
        genres: {
          connect: genreConnections,
        },
      },
    });
    gameMap.set(game.slug, saved.id);
  }

  // 5. Seed Sample Backlogs & Reviews for Demo User
  const sampleBacklogs: Array<{
    slug: string;
    status: PlayStatus;
    wishlisted: boolean;
    hoursPlayed: number;
    notes: string;
  }> = [
    {
      slug: "elden-ring",
      status: PlayStatus.TAMAT,
      wishlisted: false,
      hoursPlayed: 118,
      notes: "Tamat dengan build Dexterity/Bleed di level 145.",
    },
    {
      slug: "baldurs-gate-3",
      status: PlayStatus.SEDANG_DIMAINKAN,
      wishlisted: true,
      hoursPlayed: 64,
      notes: "Sedang eksplorasi Act 3 di Lower City.",
    },
    {
      slug: "metaphor-refantazio",
      status: PlayStatus.BELUM_DIMAINKAN,
      wishlisted: true,
      hoursPlayed: 0,
      notes: "Menunggu diskon akhir tahun di Steam.",
    },
  ];

  for (const item of sampleBacklogs) {
    const gameId = gameMap.get(item.slug);
    if (!gameId) continue;

    await prisma.backlog.upsert({
      where: {
        userId_gameId: {
          userId: demoUser.id,
          gameId,
        },
      },
      update: {
        status: item.status,
        wishlisted: item.wishlisted,
        hoursPlayed: item.hoursPlayed,
        notes: item.notes,
      },
      create: {
        userId: demoUser.id,
        gameId,
        status: item.status,
        wishlisted: item.wishlisted,
        hoursPlayed: item.hoursPlayed,
        notes: item.notes,
      },
    });
  }

  const sampleReviews = [
    {
      userId: demoUser.id,
      slug: "elden-ring",
      rating: 5,
      title: "Desain peta terbuka paling berkesan dekade ini",
      content:
        "Setiap sudut Lands Between selalu menyimpan kejutan bermakna, bukan sekadar ikon penanda di peta. Pertarungan bos menantang namun adil.",
    },
    {
      userId: demoUser.id,
      slug: "baldurs-gate-3",
      rating: 5,
      title: "Kebebasan bermain peran tanpa kompromi",
      content:
        "Hampir semua masalah punya tiga sampai empat pendekatan kreatif. Dialog antar anggota party terasa hidup dari awal sampai akhir.",
    },
    {
      userId: admin.id,
      slug: "hollow-knight",
      rating: 5,
      title: "Atmosfer sunyi dan kontrol sangat presisi",
      content:
        "Nilai konten yang luar biasa dengan musik latar City of Tears yang sulit dilupakan.",
    },
  ];

  for (const rev of sampleReviews) {
    const gameId = gameMap.get(rev.slug);
    if (!gameId) continue;

    await prisma.review.upsert({
      where: {
        userId_gameId: {
          userId: rev.userId,
          gameId,
        },
      },
      update: {
        rating: rev.rating,
        title: rev.title,
        content: rev.content,
      },
      create: {
        userId: rev.userId,
        gameId,
        rating: rev.rating,
        title: rev.title,
        content: rev.content,
      },
    });
  }

  console.log("Seeding selesai. Akun demo siap digunakan.");
}

main()
  .catch((error) => {
    console.error("Gagal menjalankan seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
