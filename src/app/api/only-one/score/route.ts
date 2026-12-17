import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirestoreDb } from "@/lib/serverDb";
import { ROOMS, verifyCaller } from "@/lib/onlyOneServer";
import { CATS, scoreRound, keyMap } from "@/lib/games/onlyOneCore";

export const dynamic = "force-dynamic";

// POST { room, gen, round }  (Authorization: Bearer <Firebase ID token>)
// Closes the round and scores it exactly once. Only the room's games master may call it.
// The transaction flips the room to "reveal", so any answer written afterwards is rejected by the rules
// and any second call for the same round finds the round already closed and changes nothing.
export async function POST(req: Request) {
  try {
    const uid = await verifyCaller(req);
    if (!uid) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    const { room, gen, round } = await req.json().catch(() => ({}));
    if (typeof room !== "string" || !/^[A-Z0-9]{4}$/.test(room)) {
      return NextResponse.json({ error: "Bad room" }, { status: 400 });
    }
    const db = getFirestoreDb();
    if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 500 });

    const roomRef = db.collection(ROOMS).doc(room);
    const outcome = await db.runTransaction(async tx => {
      const snap = await tx.get(roomRef);
      if (!snap.exists) return { status: 404, body: { error: "Room not found" } };
      const g = snap.data() as any;
      if (g.hostUid !== uid) return { status: 403, body: { error: "Only the games master can close a round" } };
      if (g.phase !== "round" || g.gen !== gen || g.round !== round) {
        return { status: 200, body: { ok: true, alreadyClosed: true } };
      }
      const catIdx = g.order?.[g.round - 1];
      const cat = CATS[catIdx];
      if (!cat) return { status: 400, body: { error: "Round has no category" } };

      const [playersSnap, answersSnap] = await Promise.all([
        tx.get(roomRef.collection("players")),
        tx.get(roomRef.collection("answers")),
      ]);
      const answers: Record<string, any> = {};
      answersSnap.docs.forEach(d => { answers[d.id] = d.data(); });
      const players = playersSnap.docs
        .map(d => ({ uid: d.id, name: String(d.data().name || "Player"), at: d.data().joinedAt?.toMillis?.() || 0 }))
        .sort((a, b) => a.at - b.at);

      const rows = players.map(p => {
        const a = answers[p.uid];
        const current = a && a.gen === g.gen && a.round === g.round;
        return { uid: p.uid, name: p.name, text: current ? String(a.text || "") : "" };
      });
      const results = scoreRound(cat, rows);
      const scores: Record<string, number> = { ...(g.scores || {}) };
      results.forEach(r => { scores[r.uid] = (scores[r.uid] || 0) + r.points; });

      tx.update(roomRef, { phase: "reveal", results, scores, key: keyMap(cat).main, closedAt: FieldValue.serverTimestamp() });
      return { status: 200, body: { ok: true } };
    });
    return NextResponse.json(outcome.body, { status: outcome.status });
  } catch (e) {
    console.error("only-one score error:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
