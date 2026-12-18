import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseJsonBody, resolveTraceId } from "@/lib/api-response";
import { requireApiAuth } from "@/lib/api-auth";
import { validateReviewPayload } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, context: RouteContext) {
  const traceId = resolveTraceId(req);
  const { id } = await context.params;

  try {
    const review = await prisma.review.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true } },
        game: { select: { id: true, title: true, slug: true } },
      },
    });

    if (!review) {
      return apiError("Ulasan tidak ditemukan", { status: 404, traceId });
    }

    return apiSuccess(review, { message: "Detail ulasan berhasil diambil", traceId });
  } catch {
    return apiError("Gagal mengambil detail ulasan", { status: 500, traceId });
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const authResult = await requireApiAuth(req);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  const parsed = await parseJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.response;

  try {
    const existing = await prisma.review.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Ulasan tidak ditemukan", { status: 404, traceId: authResult.traceId });
    }

    // ABAC: hanya penulis asli yang boleh mengedit isi ulasan
    if (existing.userId !== authResult.user.id) {
      return apiError("Anda hanya dapat mengubah ulasan milik sendiri", {
        status: 403,
        traceId: authResult.traceId,
      });
    }

    const validated = validateReviewPayload({
      gameId: existing.gameId,
      rating: parsed.data.rating ?? existing.rating,
      title: parsed.data.title ?? existing.title,
      content: parsed.data.content ?? existing.content,
    });

    if (!validated.data) {
      return apiError("Validasi pembaruan ulasan gagal", {
        status: 400,
        traceId: authResult.traceId,
        details: validated.errors,
      });
    }

    const updated = await prisma.review.update({
      where: { id },
      data: {
        rating: validated.data.rating,
        title: validated.data.title,
        content: validated.data.content,
      },
    });

    return apiSuccess(updated, {
      message: "Ulasan berhasil diperbarui",
      traceId: authResult.traceId,
    });
  } catch {
    return apiError("Gagal memperbarui ulasan", { status: 500, traceId: authResult.traceId });
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const authResult = await requireApiAuth(req);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  try {
    const existing = await prisma.review.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Ulasan tidak ditemukan", { status: 404, traceId: authResult.traceId });
    }

    // Penulis sendiri ATAU admin (moderasi ulasan) boleh menghapus
    if (existing.userId !== authResult.user.id && authResult.user.role !== "admin") {
      return apiError("Akses ditolak untuk menghapus ulasan ini", {
        status: 403,
        traceId: authResult.traceId,
      });
    }

    await prisma.review.delete({ where: { id } });
    return apiSuccess(
      { deletedId: id },
      { message: "Ulasan berhasil dihapus", traceId: authResult.traceId }
    );
  } catch {
    return apiError("Gagal menghapus ulasan", { status: 500, traceId: authResult.traceId });
  }
}
