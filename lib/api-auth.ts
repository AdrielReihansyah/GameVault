import { NextRequest } from "next/server";
import { auth, type CurrentSessionUser } from "./auth";
import { apiError, resolveTraceId } from "./api-response";

export async function requireApiAuth(req: NextRequest): Promise<
  | { ok: true; user: CurrentSessionUser; traceId: string }
  | { ok: false; response: ReturnType<typeof apiError> }
> {
  const traceId = resolveTraceId(req);

  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session?.user) {
      return {
        ok: false,
        response: apiError("Sesi login tidak ditemukan atau telah berakhir", {
          status: 401,
          traceId,
        }),
      };
    }

    const role = (session.user as { role?: string }).role === "admin" ? "admin" : "user";
    return {
      ok: true,
      traceId,
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role,
      },
    };
  } catch {
    return {
      ok: false,
      response: apiError("Autentikasi gagal diverifikasi", {
        status: 401,
        traceId,
      }),
    };
  }
}

export async function requireApiAdmin(req: NextRequest): Promise<
  | { ok: true; user: CurrentSessionUser; traceId: string }
  | { ok: false; response: ReturnType<typeof apiError> }
> {
  const authResult = await requireApiAuth(req);
  if (!authResult.ok) return authResult;

  if (authResult.user.role !== "admin") {
    return {
      ok: false,
      response: apiError("Akses ditolak. Endpoint ini hanya untuk role admin", {
        status: 403,
        traceId: authResult.traceId,
      }),
    };
  }

  return authResult;
}
