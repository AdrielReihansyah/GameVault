import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

// Bagian 18: Readiness probe memeriksa dependency kritis (PostgreSQL) dengan query ringan
export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        status: "DOWN",
        service: "gamevault-web",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
        checks: { database: "DOWN" },
      },
      { status: 503 }
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      {
        status: "UP",
        service: "gamevault-web",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
        checks: { database: "UP" },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        status: "DOWN",
        service: "gamevault-web",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
        checks: { database: "DOWN" },
      },
      { status: 503 }
    );
  }
}
