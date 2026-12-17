import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirestoreDb } from "@/lib/serverDb";
import { ROOMS, verifyCaller, adminCodeMatches, makeRoomCode } from "@/lib/onlyOneServer";

export const dynamic = "force-dynamic";

// POST { adminCode }  (Authorization: Bearer <Firebase ID token>)
// Creates a room owned by the caller. Only someone with the admin access code can do this.
export async function POST(req: Request) {
  try {
    const uid = await verifyCaller(req);
    if (!uid) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    if (!adminCodeMatches(body?.adminCode)) {
      return NextResponse.json({ error: "Wrong admin access code" }, { status: 403 });
    }
    const db = getFirestoreDb();
    if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 500 });

    for (let i = 0; i < 8; i++) {
      const code = makeRoomCode();
      const ref = db.collection(ROOMS).doc(code);
      try {
        await ref.create({
          hostUid: uid, createdAt: FieldValue.serverTimestamp(),
          phase: "lobby", gen: 0, round: 0, total: 10, scores: {},
        });
        return NextResponse.json({ code });
      } catch (e: any) {
        if (e?.code === 6 || /already exists/i.test(e?.message || "")) continue; // code taken, try another
        throw e;
      }
    }
    return NextResponse.json({ error: "Could not allocate a room code" }, { status: 500 });
  } catch (e) {
    console.error("only-one create error:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
