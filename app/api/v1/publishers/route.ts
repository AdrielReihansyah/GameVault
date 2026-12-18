import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseJsonBody, resolveTraceId } from "@/lib/api-response";
import { requireApiAdmin } from "@/lib/api-auth";
import { validatePublisherPayload } from "@/lib/validators";

export async function GET(req: NextRequest) {
  const traceId = resolveTraceId(req);
  const { searchParams } = new URL(req.url);
  const search = (searchParams.get("cari") ?? "").trim();

  try {
    const publishers = await prisma.publisher.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { country: { contains: search, mode: "insensitive" } },
            ],
          }
        : undefined,
      include: {
        _count: { select: { games: true } },
      },
      orderBy: { name: "asc" },
    });

    return apiSuccess({ items: publishers }, { message: "Daftar publisher berhasil diambil", traceId });
  } catch {
    return apiError("Gagal memuat daftar publisher", { status: 500, traceId });
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireApiAdmin(req);
  if (!admin.ok) return admin.response;

  const parsed = await parseJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.response;

  const validated = validatePublisherPayload(parsed.data);
  if (!validated.data) {
    return apiError("Validasi publisher gagal", {
      status: 400,
      traceId: admin.traceId,
      details: validated.errors,
    });
  }

  try {
    const exists = await prisma.publisher.findUnique({ where: { slug: validated.data.slug } });
    if (exists) {
      return apiError("Publisher sudah terdaftar", {
        status: 409,
        traceId: admin.traceId,
        details: [{ field: "name", issue: "Nama publisher sudah dipakai" }],
      });
    }

    const created = await prisma.publisher.create({ data: validated.data });
    return apiSuccess(created, {
      message: "Publisher berhasil ditambahkan",
      status: 201,
      traceId: admin.traceId,
      location: `/api/v1/publishers/${created.id}`,
    });
  } catch {
    return apiError("Gagal menyimpan publisher", { status: 500, traceId: admin.traceId });
  }
}
