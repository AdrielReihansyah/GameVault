import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseJsonBody, resolveTraceId } from "@/lib/api-response";
import { requireApiAuth } from "@/lib/api-auth";
import { validateReviewPayload } from "@/lib/validators";

export async function GET(req: NextRequest) {
  const traceId = resolveTraceId(req);
  const { searchParams } = new URL(req.url);
  const gameId = (searchParams.get("gameId") ?? "").trim();
  const search = (searchParams.get("cari") ?? "").trim();
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") ?? "15", 10) || 15));
  const skip = (page - 1) * limit;

  const where = {
    ...(gameId ? { gameId } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" as const } },
            { content: { contains: search, mode: "insensitive" as const } },
            { game: { title: { contains: search, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };

  try {
    const [totalData, items] = await Promise.all([
      prisma.review.count({ where }),
      prisma.review.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: { select: { id: true, name: true } },
          game: { select: { id: true, title: true, slug: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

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
      { message: "Daftar ulasan berhasil diambil", traceId }
    );
  } catch {
    return apiError("Gagal memuat daftar ulasan", { status: 500, traceId });
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireApiAuth(req);
  if (!authResult.ok) return authResult.response;

  const parsed = await parseJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.response;

  const validated = validateReviewPayload(parsed.data);
  if (!validated.data) {
    return apiError("Validasi ulasan gagal", {
      status: 400,
      traceId: authResult.traceId,
      details: validated.errors,
    });
  }

  try {
    const game = await prisma.game.findUnique({
      where: { id: validated.data.gameId },
      select: { id: true },
    });
    if (!game) {
      return apiError("Game yang diulas tidak ditemukan", {
        status: 404,
        traceId: authResult.traceId,
      });
    }

    const saved = await prisma.review.upsert({
      where: {
        userId_gameId: {
          userId: authResult.user.id,
          gameId: validated.data.gameId,
        },
      },
      update: {
        rating: validated.data.rating,
        title: validated.data.title,
        content: validated.data.content,
      },
      create: {
        userId: authResult.user.id,
        gameId: validated.data.gameId,
        rating: validated.data.rating,
        title: validated.data.title,
        content: validated.data.content,
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    return apiSuccess(saved, {
      message: "Ulasan berhasil dipublikasikan",
      status: 201,
      traceId: authResult.traceId,
      location: `/api/v1/reviews/${saved.id}`,
    });
  } catch {
    return apiError("Gagal menyimpan ulasan", {
      status: 500,
      traceId: authResult.traceId,
    });
  }
}
