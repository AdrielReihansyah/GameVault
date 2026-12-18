import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseJsonBody, resolveTraceId } from "@/lib/api-response";
import { requireApiAdmin } from "@/lib/api-auth";
import { validateGamePayload } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, context: RouteContext) {
  const traceId = resolveTraceId(req);
  const { id } = await context.params;

  try {
    const game = await prisma.game.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        publisher: { select: { id: true, name: true, slug: true, country: true } },
        genres: { select: { id: true, name: true, slug: true } },
        reviews: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!game) {
      return apiError("Game tidak ditemukan", { status: 404, traceId });
    }

    return apiSuccess(game, { message: "Detail game berhasil diambil", traceId });
  } catch {
    return apiError("Gagal mengambil detail game", { status: 500, traceId });
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const admin = await requireApiAdmin(req);
  if (!admin.ok) return admin.response;

  const { id } = await context.params;
  const parsed = await parseJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.response;

  try {
    const existing = await prisma.game.findUnique({
      where: { id },
      include: { genres: { select: { id: true } } },
    });
    if (!existing) {
      return apiError("Game tidak ditemukan", { status: 404, traceId: admin.traceId });
    }

    const mergedPayload: Record<string, unknown> = {
      title: parsed.data.title ?? existing.title,
      slug: parsed.data.slug ?? existing.slug,
      description: parsed.data.description ?? existing.description,
      coverUrl: parsed.data.coverUrl ?? existing.coverUrl,
      releaseYear: parsed.data.releaseYear ?? existing.releaseYear,
      developer: parsed.data.developer ?? existing.developer,
      platforms: parsed.data.platforms ?? existing.platforms,
      cheapSharkQuery:
        parsed.data.cheapSharkQuery !== undefined
          ? parsed.data.cheapSharkQuery
          : existing.cheapSharkQuery,
      featured: parsed.data.featured !== undefined ? parsed.data.featured : existing.featured,
      publisherId: parsed.data.publisherId ?? existing.publisherId,
      genreIds: parsed.data.genreIds ?? existing.genres.map((g) => g.id),
    };

    const validated = validateGamePayload(mergedPayload);
    if (!validated.data) {
      return apiError("Validasi pembaruan game gagal", {
        status: 400,
        traceId: admin.traceId,
        details: validated.errors,
      });
    }

    const conflict = await prisma.game.findFirst({
      where: {
        slug: validated.data.slug,
        NOT: { id },
      },
    });
    if (conflict) {
      return apiError("Slug sudah dipakai oleh game lain", {
        status: 409,
        traceId: admin.traceId,
        details: [{ field: "slug", issue: "Slug harus unik" }],
      });
    }

    const updated = await prisma.game.update({
      where: { id },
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
          set: validated.data.genreIds.map((gid) => ({ id: gid })),
        },
      },
      include: {
        publisher: { select: { id: true, name: true, slug: true, country: true } },
        genres: { select: { id: true, name: true, slug: true } },
      },
    });

    return apiSuccess(updated, {
      message: "Data game berhasil diperbarui",
      traceId: admin.traceId,
    });
  } catch {
    return apiError("Gagal memperbarui data game", { status: 500, traceId: admin.traceId });
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const admin = await requireApiAdmin(req);
  if (!admin.ok) return admin.response;

  const { id } = await context.params;
  try {
    const existing = await prisma.game.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Game tidak ditemukan", { status: 404, traceId: admin.traceId });
    }

    await prisma.game.delete({ where: { id } });
    return apiSuccess(
      { deletedId: id },
      { message: "Game berhasil dihapus", status: 200, traceId: admin.traceId }
    );
  } catch {
    return apiError("Gagal menghapus game", { status: 500, traceId: admin.traceId });
  }
}
