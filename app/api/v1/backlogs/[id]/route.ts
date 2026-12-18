import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseJsonBody } from "@/lib/api-response";
import { requireApiAuth } from "@/lib/api-auth";
import { validateBacklogPayload } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  const authResult = await requireApiAuth(req);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  const parsed = await parseJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.response;

  try {
    const existing = await prisma.backlog.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Data backlog tidak ditemukan", {
        status: 404,
        traceId: authResult.traceId,
      });
    }

    // ABAC check (Bagian 9): Cegah BOLA/IDOR dengan memastikan kepemilikan resource
    if (existing.userId !== authResult.user.id && authResult.user.role !== "admin") {
      return apiError("Anda tidak memiliki akses ke item backlog ini", {
        status: 403,
        traceId: authResult.traceId,
      });
    }

    const validated = validateBacklogPayload({
      gameId: existing.gameId,
      wishlisted:
        parsed.data.wishlisted !== undefined ? parsed.data.wishlisted : existing.wishlisted,
      status: parsed.data.status ?? existing.status,
      hoursPlayed:
        parsed.data.hoursPlayed !== undefined ? parsed.data.hoursPlayed : existing.hoursPlayed,
      notes: parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
    });

    if (!validated.data) {
      return apiError("Validasi pembaruan backlog gagal", {
        status: 400,
        traceId: authResult.traceId,
        details: validated.errors,
      });
    }

    const updated = await prisma.backlog.update({
      where: { id },
      data: {
        wishlisted: validated.data.wishlisted,
        status: validated.data.status,
        hoursPlayed: validated.data.hoursPlayed,
        notes: validated.data.notes,
      },
    });

    return apiSuccess(updated, {
      message: "Status bermain berhasil diperbarui",
      traceId: authResult.traceId,
    });
  } catch {
    return apiError("Gagal memperbarui backlog", {
      status: 500,
      traceId: authResult.traceId,
    });
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const authResult = await requireApiAuth(req);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  try {
    const existing = await prisma.backlog.findUnique({ where: { id } });
    if (!existing) {
      return apiError("Data backlog tidak ditemukan", {
        status: 404,
        traceId: authResult.traceId,
      });
    }

    if (existing.userId !== authResult.user.id && authResult.user.role !== "admin") {
      return apiError("Anda tidak berhak menghapus backlog pengguna lain", {
        status: 403,
        traceId: authResult.traceId,
      });
    }

    await prisma.backlog.delete({ where: { id } });
    return apiSuccess(
      { deletedId: id },
      { message: "Game dihapus dari backlog", traceId: authResult.traceId }
    );
  } catch {
    return apiError("Gagal menghapus item backlog", {
      status: 500,
      traceId: authResult.traceId,
    });
  }
}
