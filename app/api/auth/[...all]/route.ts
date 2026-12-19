import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/prisma";
import { toNextJsHandler } from "better-auth/next-js";

const handler = toNextJsHandler(auth);

export async function GET(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        message:
          "Database belum terhubung. Buat file .env dengan DATABASE_URL yang valid lalu jalankan migrasi & seed.",
      },
      { status: 503 }
    );
  }
  return handler.GET(req);
}

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        message:
          "Database belum terhubung. Buat file .env dengan DATABASE_URL yang valid lalu jalankan migrasi & seed.",
      },
      { status: 503 }
    );
  }
  return handler.POST(req);
}
