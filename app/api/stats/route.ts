import { NextResponse } from "next/server";
import { getComplaintStats } from "@/src/services/statsStore";

export async function GET() {
  return NextResponse.json({ stats: getComplaintStats() });
}
