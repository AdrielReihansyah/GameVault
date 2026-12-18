import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, apiSuccess, parseJsonBody, resolveTraceId } from "@/lib/api-response";
import { requireApiAdmin } from "@/lib/api-auth";
import { validateGenrePayload } from "@/lib/validators";

export async function GET(req: NextRequest) {
  const traceId = resolveTraceId(req);
  const { searchParams } = new URL(req.url);
  const search = (searchParams.get("cari") ?? "").trim();

  try {
    const genres = await prisma.genre.findMany({
      where: search
        ? {
            name: { contains: search, mode: "insensitive" },
          }
        : undefined,
      include: {
        _count: {
          select: { games: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return apiSuccess({ items: genres }, { message: "Daftar genre berhasil diambil", traceId });
  } catch {
    return apiError("Gagal memuat daftar genre", { status: 500, traceId });
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireApiAdmin(req);
  if (!admin.ok) return admin.response;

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
    const exists = await prisma.genre.findUnique({ where: { slug: validated.data.slug } });
    if (exists) {
      return apiError("Genre dengan slug tersebut sudah ada", {
        status: 409,
        traceId: admin.traceId,
        details: [{ field: "name", issue: "Genre sudah terdaftar" }],
      });
    }

    const created = await prisma.genre.create({ data: validated.data });
    return apiSuccess(created, {
      message: "Genre berhasil dibuat",
      status: 201,
      traceId: admin.traceId,
      location: `/api/v1/genres/${created.id}`,
    });
  } catch {
    return apiError("Gagal menyimpan genre", { status: 500, traceId: admin.traceId });
  }
}
