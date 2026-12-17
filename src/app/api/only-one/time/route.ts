import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Server clock, so every phone can work out how far its own clock is off.
export async function GET() {
  return NextResponse.json({ now: Date.now() }, { headers: { "Cache-Control": "no-store" } });
}
