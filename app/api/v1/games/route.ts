import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseJsonBody, resolveTraceId } from "@/lib/api-response";
import { requireApiAdmin } from "@/lib/api-auth";
import { validateGamePayload } from "@/lib/validators";

export async function GET(req: NextRequest) {
  const traceId = resolveTraceId(req);
  const { searchParams } = new URL(req.url);

  const search = (searchParams.get("cari") ?? searchParams.get("q") ?? "").trim();
  const genre = (searchParams.get("genre") ?? searchParams.get("genre[eq]") ?? "").trim();
  const sortParam = searchParams.get("sort") ?? "-releaseYear";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") ?? "12", 10) || 12));
  const skip = (page - 1) * limit;

  const where = {
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" as const } },
            { developer: { contains: search, mode: "insensitive" as const } },
            { publisher: { name: { contains: search, mode: "insensitive" as const } } },
          ],
        }
      : {}),
    ...(genre
      ? {
          genres: {
            some: { slug: genre },
          },
        }
      : {}),
  };

  const orderBy =
    sortParam === "title"
      ? { title: "asc" as const }
      : sortParam === "-title"
        ? { title: "desc" as const }
        : sortParam === "releaseYear"
          ? { releaseYear: "asc" as const }
          : { releaseYear: "desc" as const };

  try {
    const [totalData, rows] = await Promise.all([
      prisma.game.count({ where }),
      prisma.game.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          publisher: {
            select: { id: true, name: true, slug: true, country: true },
          },
          genres: {
            select: { id: true, name: true, slug: true },
          },
          reviews: {
            select: { rating: true },
          },
        },
      }),
    ]);

    const items = rows.map((row) => {
      const reviewCount = row.reviews.length;
      const averageRating =
        reviewCount > 0
          ? Number((row.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1))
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

    return apiSuccess(
      {
        items,
        pagination: {
          page,
          limit,
          totalData,
          totalPages: Math.max(1, Math.ceil(totalData / limit)),
        },
      },
      { message: "Daftar game berhasil diambil", traceId }
    );
  } catch {
    return apiError("Gagal memuat daftar game dari database", {
      status: 500,
      traceId,
    });
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireApiAdmin(req);
  if (!admin.ok) return admin.response;

  const parsed = await parseJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.response;

  const validated = validateGamePayload(parsed.data);
  if (!validated.data) {
    return apiError("Validasi data game gagal", {
      status: 400,
      traceId: admin.traceId,
      details: validated.errors,
    });
  }

  try {
    const existingSlug = await prisma.game.findUnique({
      where: { slug: validated.data.slug },
    });
    if (existingSlug) {
      return apiError("Slug game sudah terdaftar", {
        status: 409,
        traceId: admin.traceId,
        details: [{ field: "slug", issue: "Gunakan judul atau slug yang berbeda" }],
      });
    }

    const created = await prisma.game.create({
      data: {
        title: validated.data.title,
        slug: validated.data.slug,
        description: validated.data.description,
        coverUrl: validated.data.coverUrl,
        releaseYear: validated.data.releaseYear,
        developer: validated.data.developer,
        platforms: validated.data.platforms,
        cheapSharkQuery: validated.data.cheapSharkQuery,
        featured: validated.data.featured,
        publisherId: validated.data.publisherId,
        genres: {
          connect: validated.data.genreIds.map((id) => ({ id })),
        },
      },
      include: {
        publisher: { select: { id: true, name: true, slug: true, country: true } },
        genres: { select: { id: true, name: true, slug: true } },
      },
    });

    return apiSuccess(created, {
      message: "Game baru berhasil ditambahkan",
      status: 201,
      traceId: admin.traceId,
      location: `/api/v1/games/${created.id}`,
    });
  } catch {
    return apiError("Gagal menyimpan game ke database", {
      status: 500,
      traceId: admin.traceId,
    });
  }
}
