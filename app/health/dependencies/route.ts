import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/api-auth";

// Bagian 25: /health/dependencies dibatasi di balik autentikasi admin agar tidak bocor ke publik
export async function GET(req: NextRequest) {
  const adminCheck = await requireApiAdmin(req);
  if (!adminCheck.ok) return adminCheck.response;

  let dbStatus: "UP" | "DOWN" = "DOWN";
  if (isDatabaseConfigured()) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbStatus = "UP";
    } catch {
      dbStatus = "DOWN";
    }
  }

  let cheapSharkStatus: "UP" | "DEGRADED" = "DEGRADED";
  try {
    const base = process.env.CHEAPSHARK_API_URL || "https://www.cheapshark.com/api/1.0";
    const res = await fetch(`${base}/stores`, { signal: AbortSignal.timeout(2500) });
    if (res.ok) cheapSharkStatus = "UP";
  } catch {
    cheapSharkStatus = "DEGRADED";
  }

  const overall =
    dbStatus === "DOWN" ? "DOWN" : cheapSharkStatus === "DEGRADED" ? "DEGRADED" : "UP";
  const httpStatus = overall === "DOWN" ? 503 : overall === "DEGRADED" ? 206 : 200;

  return NextResponse.json(
    {
      status: overall,
      service: "gamevault-web",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      checks: {
        database: dbStatus,
        cheapSharkApi: cheapSharkStatus,
      },
    },
    { status: httpStatus }
  );
}
