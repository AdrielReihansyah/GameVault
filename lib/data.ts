import { prisma, isDatabaseConfigured } from "./prisma";
import { INITIAL_GAMES, INITIAL_GENRES, INITIAL_PUBLISHERS } from "./seed-data";
import type { GameDto, GenreDto, PublisherDto, ReviewDto } from "@/types/gamevault";

function getFallbackGenres(): GenreDto[] {
  return INITIAL_GENRES.map((g, idx) => ({
    id: `fallback-genre-${idx + 1}`,
    name: g.name,
    slug: g.slug,
  }));
}

function getFallbackPublishers(): PublisherDto[] {
  return INITIAL_PUBLISHERS.map((p, idx) => ({
    id: `fallback-pub-${idx + 1}`,
    name: p.name,
    slug: p.slug,
    country: p.country,
    foundedYear: p.foundedYear,
    website: p.website,
  }));
}

function getFallbackGames(): GameDto[] {
  const genres = getFallbackGenres();
  const publishers = getFallbackPublishers();

  return INITIAL_GAMES.map((g, idx) => {
    const pub = publishers.find((p) => p.slug === g.publisherSlug) ?? publishers[0];
    const matchedGenres = genres.filter((genre) => g.genreSlugs.includes(genre.slug));

    return {
      id: `fallback-game-${idx + 1}`,
      title: g.title,
      slug: g.slug,
      description: g.description,
      coverUrl: g.coverUrl,
      releaseYear: g.releaseYear,
      developer: g.developer,
      platforms: g.platforms,
      cheapSharkQuery: g.cheapSharkQuery,
      featured: g.featured,
      publisherId: pub.id,
      publisher: {
        id: pub.id,
        name: pub.name,
        slug: pub.slug,
        country: pub.country,
      },
      genres: matchedGenres,
      averageRating: 4.8,
      reviewCount: 2,
    };
  });
}

export async function listCatalogGames(filters?: {
  search?: string;
  genreSlug?: string;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<{ games: GameDto[]; usingFallback: boolean }> {
  const search = filters?.search?.trim().toLowerCase() || "";
  const genreSlug = filters?.genreSlug?.trim() || "";

  if (!isDatabaseConfigured()) {
    let items = getFallbackGames();
    if (filters?.featuredOnly) items = items.filter((g) => g.featured);
    if (search) {
      items = items.filter(
        (g) =>
          g.title.toLowerCase().includes(search) ||
          g.developer.toLowerCase().includes(search) ||
          g.publisher.name.toLowerCase().includes(search)
      );
    }
    if (genreSlug) {
      items = items.filter((g) => g.genres.some((gen) => gen.slug === genreSlug));
    }
    if (filters?.limit) items = items.slice(0, filters.limit);
    return { games: items, usingFallback: true };
  }

  try {
    const rows = await prisma.game.findMany({
      where: {
        ...(filters?.featuredOnly ? { featured: true } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: "insensitive" } },
                { developer: { contains: search, mode: "insensitive" } },
                { publisher: { name: { contains: search, mode: "insensitive" } } },
              ],
            }
          : {}),
        ...(genreSlug
          ? {
              genres: {
                some: { slug: genreSlug },
              },
            }
          : {}),
      },
      include: {
        publisher: {
          select: { id: true, name: true, slug: true, country: true },
        },
        genres: {
          select: { id: true, name: true, slug: true },
          orderBy: { name: "asc" },
        },
        reviews: {
          select: { rating: true },
        },
      },
      orderBy: [{ featured: "desc" }, { releaseYear: "desc" }, { title: "asc" }],
      ...(filters?.limit ? { take: filters.limit } : {}),
    });

    const games: GameDto[] = rows.map((row) => {
      const reviewCount = row.reviews.length;
      const averageRating =
        reviewCount > 0
          ? Number(
              (row.reviews.reduce((acc, item) => acc + item.rating, 0) / reviewCount).toFixed(1)
            )
          : null;

      return {
        id: row.id,
        title: row.title,
        slug: row.slug,
        description: row.description,
        coverUrl: row.coverUrl,
        releaseYear: row.releaseYear,
        developer: row.developer,
        platforms: row.platforms,
        cheapSharkQuery: row.cheapSharkQuery,
        featured: row.featured,
        publisherId: row.publisherId,
        publisher: row.publisher,
        genres: row.genres,
        averageRating,
        reviewCount,
      };
    });

    return { games, usingFallback: false };
  } catch {
    return { games: getFallbackGames(), usingFallback: true };
  }
}

export async function listAllGenres(): Promise<GenreDto[]> {
  if (!isDatabaseConfigured()) return getFallbackGenres();
  try {
    return await prisma.genre.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { name: "asc" },
    });
  } catch {
    return getFallbackGenres();
  }
}

export async function listAllPublishers(): Promise<PublisherDto[]> {
  if (!isDatabaseConfigured()) return getFallbackPublishers();
  try {
    return await prisma.publisher.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { games: true },
        },
      },
    });
  } catch {
    return getFallbackPublishers();
  }
}

export async function getGameDetailBySlug(slug: string): Promise<{
  game: GameDto | null;
  reviews: ReviewDto[];
}> {
  if (!isDatabaseConfigured()) {
    const game = getFallbackGames().find((item) => item.slug === slug) ?? null;
    return { game, reviews: [] };
  }

  try {
    const row = await prisma.game.findUnique({
      where: { slug },
      include: {
        publisher: {
          select: { id: true, name: true, slug: true, country: true },
        },
        genres: {
          select: { id: true, name: true, slug: true },
          orderBy: { name: "asc" },
        },
        reviews: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!row) {
      return { game: null, reviews: [] };
    }

    const reviewCount = row.reviews.length;
    const averageRating =
      reviewCount > 0
        ? Number((row.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1))
        : null;

    const game: GameDto = {
      id: row.id,
      title: row.title,
      slug: row.slug,
      description: row.description,
      coverUrl: row.coverUrl,
      releaseYear: row.releaseYear,
      developer: row.developer,
      platforms: row.platforms,
      cheapSharkQuery: row.cheapSharkQuery,
      featured: row.featured,
      publisherId: row.publisherId,
      publisher: row.publisher,
      genres: row.genres,
      averageRating,
      reviewCount,
    };

    const reviews: ReviewDto[] = row.reviews.map((rev) => ({
      id: rev.id,
      userId: rev.userId,
      gameId: rev.gameId,
      rating: rev.rating,
      title: rev.title,
      content: rev.content,
      createdAt: rev.createdAt.toISOString(),
      user: rev.user,
    }));

    return { game, reviews };
  } catch {
    const game = getFallbackGames().find((item) => item.slug === slug) ?? null;
    return { game, reviews: [] };
  }
}
