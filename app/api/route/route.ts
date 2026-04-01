import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "Resolve AI",
    status: "up",
    now: new Date().toISOString(),
  });
}

