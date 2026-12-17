// Live multi-player test for Only One: 1 games master + N players, each with its own Firebase app/anonymous user,
// all listening in realtime. Runs one full round against the real site and checks every player sees every phase.
// Usage: node scripts/test-only-one-live.mjs [site] [players]
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { initializeFirestore, doc, setDoc, updateDoc, onSnapshot, serverTimestamp, getDoc } from "firebase/firestore";

const SITE = process.argv[2] || "https://www.gameshut.ng";
const N = Number(process.argv[3] || 4);
const cfg = { apiKey: "AIzaSyARShB6JjstbMW_yptcOtBEcepbbG73plg", authDomain: "gameshut-5d5a9.firebaseapp.com", projectId: "gameshut-5d5a9", appId: "1:712219414901:web:b50e249276e928919fc33c" };

async function client(name) {
  const app = initializeApp(cfg, name);
  const auth = getAuth(app);
  const { user } = await signInAnonymously(auth);
  const db = initializeFirestore(app, { experimentalForceLongPolling: true });
  return { app, auth, db, uid: user.uid, name };
}
const wait = (ms) => new Promise(r => setTimeout(r, ms));
function until(fn, ms, label) {
  return new Promise((res, rej) => {
    const t0 = Date.now();
    const iv = setInterval(() => { if (fn()) { clearInterval(iv); res(Date.now() - t0); } else if (Date.now() - t0 > ms) { clearInterval(iv); rej(new Error("timeout: " + label)); } }, 50);
  });
}

const host = await client("host");
const token = await host.auth.currentUser.getIdToken();
const cr = await fetch(`${SITE}/api/only-one/create`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ adminCode: "GAMESHUT2026" }) });
const { code } = await cr.json();
console.log("room", code, "status", cr.status);

const players = [];
for (let i = 0; i < N; i++) players.push(await client("p" + i));
// every player listens to the room doc
const seen = players.map(() => ({ phase: null }));
const unsubs = players.map((p, i) => onSnapshot(doc(p.db, "only_one_rooms", code), s => { seen[i].phase = s.data()?.phase; seen[i].round = s.data()?.round; }));
for (const p of players) await setDoc(doc(p.db, "only_one_rooms", code, "players", p.uid), { name: "Tester" + p.name, joinedAt: serverTimestamp() });
console.log(N, "players joined");

// host starts round 1 with a fixed category order so we know valid answers: use category 0
await updateDoc(doc(host.db, "only_one_rooms", code), { gen: 1, phase: "round", round: 1, total: 10, order: [0,1,2,3,4,5,6,7,8,9], startedAt: serverTimestamp(), scores: {}, results: null, key: null });
const tRound = await until(() => seen.every(s => s.phase === "round"), 10000, "all players see round");
console.log("all players saw the round within", tRound, "ms");

// all players answer at the same time; two share an answer
const { CATS } = await import("../src/lib/games/onlyOneCore.ts").catch(() => ({ CATS: null }));
const valid = CATS ? String(CATS[0][1]).split(",") : null;
const answers = players.map((_, i) => valid ? (i < 2 ? valid[0] : valid[i]) : "x" + i);
const results = await Promise.allSettled(players.map((p, i) => setDoc(doc(p.db, "only_one_rooms", code, "answers", p.uid), { gen: 1, round: 1, text: i === 1 ? " " + answers[i].toUpperCase() + " " : answers[i], at: Date.now() })));
console.log("answers written:", results.map(r => r.status).join(", "));

// a player must not be able to read another player's answer
const peek = await getDoc(doc(players[0].db, "only_one_rooms", code, "answers", players[1].uid)).then(() => "READABLE (BAD)", () => "blocked (good)");
console.log("peek at other answer:", peek);

const sr = await fetch(`${SITE}/api/only-one/score`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ room: code, gen: 1, round: 1 }) });
console.log("score", sr.status, await sr.text());
const tReveal = await until(() => seen.every(s => s.phase === "reveal"), 10000, "all players see reveal");
console.log("all players saw the reveal within", tReveal, "ms");
const final = (await getDoc(doc(host.db, "only_one_rooms", code))).data();
console.log("category:", CATS?.[0]?.[0]);
for (const r of final.results) console.log(" ", r.name, JSON.stringify(r.text), "->", r.status, r.pts ?? "");
console.log("scores:", JSON.stringify(final.scores));

await updateDoc(doc(host.db, "only_one_rooms", code), { phase: "final" });
unsubs.forEach(u => u());
await wait(300);
for (const c of [host, ...players]) await deleteApp(c.app);
process.exit(0);
