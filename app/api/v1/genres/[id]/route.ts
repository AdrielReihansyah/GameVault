import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseJsonBody, resolveTraceId } from "@/lib/api-response";
import { requireApiAdmin } from "@/lib/api-auth";
import { validateGenrePayload } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, context: RouteContext) {
  const traceId = resolveTraceId(req);
  const { id } = await context.params;

  try {
    const genre = await prisma.genre.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: { _count: { select: { games: true } } },
    });

    if (!genre) {
      return apiError("Genre tidak ditemukan", { status: 404, traceId });
    }

    return apiSuccess(genre, { message: "Detail genre berhasil diambil", traceId });
  } catch {
    return apiError("Gagal mengambil detail genre", { status: 500, traceId });
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const admin = await requireApiAdmin(req);
  if (!admin.ok) return admin.response;

  const { id } = await context.params;
  const parsed = await parseJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.response;

  const validated = validateGenrePayload(parsed.data);
  if (!validated.data) {
    return apiError("Validasi genre gagal", {
      status: 400,
      traceId: admin.traceId,
      details: validated.errors,
    });
  }

  try {
    const existing = await prisma.genre.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Genre tidak ditemukan", { status: 404, traceId: admin.traceId });
    }

    const updated = await prisma.genre.update({
      where: { id },
      data: validated.data,
    });

    return apiSuccess(updated, { message: "Genre berhasil diperbarui", traceId: admin.traceId });
  } catch {
    return apiError("Gagal memperbarui genre", { status: 500, traceId: admin.traceId });
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const admin = await requireApiAdmin(req);
  if (!admin.ok) return admin.response;

  const { id } = await context.params;
  try {
    const existing = await prisma.genre.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Genre tidak ditemukan", { status: 404, traceId: admin.traceId });
    }

    await prisma.genre.delete({ where: { id } });
    return apiSuccess({ deletedId: id }, { message: "Genre berhasil dihapus", traceId: admin.traceId });
  } catch {
    return apiError("Gagal menghapus genre", { status: 500, traceId: admin.traceId });
  }
}
