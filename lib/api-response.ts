import { NextRequest, NextResponse } from "next/server";

export const API_VERSION = "1.0.0";

export interface ValidationDetail {
  field: string;
  issue: string;
}

export function resolveTraceId(req?: NextRequest | Request): string {
  const existing = req?.headers.get("x-request-id") || req?.headers.get("x-correlation-id");
  return existing && existing.trim().length > 0 ? existing.trim() : crypto.randomUUID();
}

export function apiSuccess<T>(
  data: T,
  options: {
    message?: string;
    status?: number;
    traceId?: string;
    location?: string;
  } = {}
): NextResponse {
  const traceId = options.traceId ?? crypto.randomUUID();
  const status = options.status ?? 200;

  const headers = new Headers({
    "X-Request-ID": traceId,
  });

  if (options.location) {
    headers.set("Location", options.location);
  }

  if (status === 204) {
    return new NextResponse(null, { status: 204, headers });
  }

  return NextResponse.json(
    {
      message: options.message ?? "Data retrieved",
      data,
      meta: {
        timestamp: new Date().toISOString(),
        version: API_VERSION,
      },
    },
    { status, headers }
  );
}

export function apiError(
  message: string,
  options: {
    status: number;
    traceId?: string;
    details?: ValidationDetail[];
  }
): NextResponse {
  const traceId = options.traceId ?? crypto.randomUUID();
  return NextResponse.json(
    {
      error: {
        message,
        traceId,
        details: options.details ?? [],
      },
    },
    {
      status: options.status,
      headers: {
        "X-Request-ID": traceId,
      },
    }
  );
}

export async function parseJsonBody<T>(req: NextRequest | Request): Promise<
  | { ok: true; data: T }
  | { ok: false; response: NextResponse }
> {
  const traceId = resolveTraceId(req);
  try {
    const body = (await req.json()) as T;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return {
        ok: false,
        response: apiError("Format JSON harus berupa objek valid", {
          status: 400,
          traceId,
          details: [{ field: "body", issue: "Payload harus berupa JSON object" }],
        }),
      };
    }
    return { ok: true, data: body };
  } catch {
    return {
      ok: false,
      response: apiError("Payload JSON rusak atau tidak dapat dibaca", {
        status: 400,
        traceId,
        details: [{ field: "body", issue: "Malformed JSON payload" }],
      }),
    };
  }
}
