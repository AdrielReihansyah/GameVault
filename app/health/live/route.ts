import { NextResponse } from "next/server";

// Bagian 17: Liveness probe TIDAK BOLEH menyentuh database / dependency eksternal
export async function GET() {
  return NextResponse.json(
    {
      status: "UP",
      service: "gamevault-web",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
