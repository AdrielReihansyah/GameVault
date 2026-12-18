import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseJsonBody } from "@/lib/api-response";
import { requireApiAuth } from "@/lib/api-auth";
import { validateBacklogPayload } from "@/lib/validators";
import type { PlayStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  const authResult = await requireApiAuth(req);
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(req.url);
  const statusFilter = (searchParams.get("status") ?? "").trim();
  const wishlistOnly = searchParams.get("wishlisted") === "true";

  try {
    const items = await prisma.backlog.findMany({
      where: {
        userId: authResult.user.id,
        ...(statusFilter
          ? { status: statusFilter as PlayStatus }
          : {}),
        ...(wishlistOnly ? { wishlisted: true } : {}),
      },
      include: {
        game: {
          select: {
            id: true,
            title: true,
            slug: true,
            coverUrl: true,
            releaseYear: true,
            developer: true,
            genres: { select: { id: true, name: true, slug: true } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return apiSuccess(
      { items },
      { message: "Koleksi backlog pengguna berhasil diambil", traceId: authResult.traceId }
    );
  } catch {
    return apiError("Gagal mengambil data backlog", {
      status: 500,
      traceId: authResult.traceId,
    });
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireApiAuth(req);
  if (!authResult.ok) return authResult.response;

  const parsed = await parseJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.response;

  const validated = validateBacklogPayload(parsed.data);
  if (!validated.data) {
    return apiError("Validasi backlog gagal", {
      status: 400,
      traceId: authResult.traceId,
      details: validated.errors,
    });
  }

  try {
    const gameExists = await prisma.game.findUnique({
      where: { id: validated.data.gameId },
      select: { id: true },
    });
    if (!gameExists) {
      return apiError("Game tidak ditemukan", {
        status: 404,
        traceId: authResult.traceId,
      });
    }

    const saved = await prisma.backlog.upsert({
      where: {
        userId_gameId: {
          userId: authResult.user.id,
          gameId: validated.data.gameId,
        },
      },
      update: {
        wishlisted: validated.data.wishlisted,
        status: validated.data.status,
        hoursPlayed: validated.data.hoursPlayed,
        notes: validated.data.notes,
      },
      create: {
        userId: authResult.user.id,
        gameId: validated.data.gameId,
        wishlisted: validated.data.wishlisted,
        status: validated.data.status,
        hoursPlayed: validated.data.hoursPlayed,
        notes: validated.data.notes,
      },
      include: {
        game: {
          select: { id: true, title: true, slug: true },
        },
      },
    });

    return apiSuccess(saved, {
      message: "Wishlist dan progres bermain berhasil disimpan",
      status: 201,
      traceId: authResult.traceId,
      location: `/api/v1/backlogs/${saved.id}`,
    });
  } catch {
    return apiError("Gagal menyimpan backlog", {
      status: 500,
      traceId: authResult.traceId,
    });
  }
}
