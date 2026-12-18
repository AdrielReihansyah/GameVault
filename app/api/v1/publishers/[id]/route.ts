import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseJsonBody, resolveTraceId } from "@/lib/api-response";
import { requireApiAdmin } from "@/lib/api-auth";
import { validatePublisherPayload } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, context: RouteContext) {
  const traceId = resolveTraceId(req);
  const { id } = await context.params;

  try {
    const publisher = await prisma.publisher.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: { _count: { select: { games: true } } },
    });

    if (!publisher) {
      return apiError("Publisher tidak ditemukan", { status: 404, traceId });
    }

    return apiSuccess(publisher, { message: "Detail publisher berhasil diambil", traceId });
  } catch {
    return apiError("Gagal mengambil detail publisher", { status: 500, traceId });
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const admin = await requireApiAdmin(req);
  if (!admin.ok) return admin.response;

  const { id } = await context.params;
  const parsed = await parseJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.response;

  try {
    const existing = await prisma.publisher.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Publisher tidak ditemukan", { status: 404, traceId: admin.traceId });
    }

    const validated = validatePublisherPayload({
      name: parsed.data.name ?? existing.name,
      slug: parsed.data.slug ?? existing.slug,
      country: parsed.data.country ?? existing.country,
      foundedYear:
        parsed.data.foundedYear !== undefined ? parsed.data.foundedYear : existing.foundedYear,
      website: parsed.data.website !== undefined ? parsed.data.website : existing.website,
    });

    if (!validated.data) {
      return apiError("Validasi publisher gagal", {
        status: 400,
        traceId: admin.traceId,
        details: validated.errors,
      });
    }

    const updated = await prisma.publisher.update({
      where: { id },
      data: validated.data,
    });

    return apiSuccess(updated, {
      message: "Publisher berhasil diperbarui",
      traceId: admin.traceId,
    });
  } catch {
    return apiError("Gagal memperbarui publisher", { status: 500, traceId: admin.traceId });
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const admin = await requireApiAdmin(req);
  if (!admin.ok) return admin.response;

  const { id } = await context.params;
  try {
    const existing = await prisma.publisher.findUnique({
      where: { id },
      include: { _count: { select: { games: true } } },
    });

    if (!existing) {
      return apiError("Publisher tidak ditemukan", { status: 404, traceId: admin.traceId });
    }

    if (existing._count.games > 0) {
      return apiError("Publisher masih memiliki game aktif dan tidak dapat dihapus", {
        status: 409,
        traceId: admin.traceId,
        details: [
          { field: "publisherId", issue: "Hapus atau pindahkan game milik publisher ini terlebih dulu" },
        ],
      });
    }

    await prisma.publisher.delete({ where: { id } });
    return apiSuccess(
      { deletedId: id },
      { message: "Publisher berhasil dihapus", traceId: admin.traceId }
    );
  } catch {
    return apiError("Gagal menghapus publisher", { status: 500, traceId: admin.traceId });
  }
}
