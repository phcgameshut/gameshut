// Security-rules tests for Only One. Needs the Firestore emulator (which needs Java):
//   npm i -D @firebase/rules-unit-testing
//   npx firebase emulators:exec --only firestore "node scripts/test-only-one-rules.mjs"
import fs from "node:fs";
import assert from "node:assert/strict";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { doc, getDoc, getDocs, collection, setDoc, updateDoc, deleteDoc, serverTimestamp } from "firebase/firestore";

const env = await initializeTestEnvironment({
  projectId: "only-one-rules-test",
  firestore: { rules: fs.readFileSync("firestore.rules", "utf8"), host: "127.0.0.1", port: 8080 },
});
const ROOM = "ABCD";
await env.withSecurityRulesDisabled(async ctx => {
  const db = ctx.firestore();
  await setDoc(doc(db, "only_one_rooms", ROOM), { hostUid: "host", createdAt: 1, phase: "lobby", gen: 0, round: 0, total: 10, scores: {} });
});

const host = env.authenticatedContext("host").firestore();
const p1 = env.authenticatedContext("p1").firestore();
const p2 = env.authenticatedContext("p2").firestore();
const anon = env.unauthenticatedContext().firestore();
const room = d => doc(d, "only_one_rooms", ROOM);
const player = (d, u) => doc(d, "only_one_rooms", ROOM, "players", u);
const answer = (d, u) => doc(d, "only_one_rooms", ROOM, "answers", u);

// joining: only as yourself, only in the lobby
await assertSucceeds(setDoc(player(p1, "p1"), { name: "Ada", joinedAt: serverTimestamp() }));
await assertSucceeds(setDoc(player(p2, "p2"), { name: "Bayo", joinedAt: serverTimestamp() }));
await assertFails(setDoc(player(p1, "p2"), { name: "Fake", joinedAt: serverTimestamp() }));
await assertFails(setDoc(player(anon, "x"), { name: "Nobody", joinedAt: serverTimestamp() }));

// clients can never create a room
await assertFails(setDoc(doc(p1, "only_one_rooms", "ZZZZ"), { hostUid: "p1", phase: "lobby" }));
// only the games master changes game state
await assertFails(updateDoc(room(p1), { phase: "round" }));
await assertSucceeds(updateDoc(room(host), { phase: "round", gen: 1, round: 1, startedAt: serverTimestamp() }));
await assertFails(updateDoc(room(host), { hostUid: "p1" }));
// nobody can join once the game has started
await assertFails(setDoc(player(env.authenticatedContext("late").firestore(), "late"), { name: "Late", joinedAt: serverTimestamp() }));

// answers: write your own, once, only while the round is open
await assertSucceeds(setDoc(answer(p1, "p1"), { gen: 1, round: 1, text: "red", at: 1 }));
await assertFails(setDoc(answer(p1, "p1"), { gen: 1, round: 1, text: "changed", at: 2 })); // second answer, same round
await assertFails(setDoc(answer(p1, "p2"), { gen: 1, round: 1, text: "x", at: 1 }));       // someone else's slot
await assertFails(setDoc(answer(p2, "p2"), { gen: 1, round: 2, text: "x", at: 1 }));       // wrong round
await assertSucceeds(setDoc(answer(p2, "p2"), { gen: 1, round: 1, text: "red", at: 1 }));

// hidden answers
await assertSucceeds(getDoc(answer(p1, "p1")));
await assertFails(getDoc(answer(p1, "p2")));
await assertFails(getDocs(collection(room(p1), "answers")));
await assertSucceeds(getDocs(collection(room(host), "answers")));

// players cannot remove other players; the games master can
await assertFails(deleteDoc(player(p1, "p2")));
await assertSucceeds(deleteDoc(player(host, "p2")));

// round closes -> late answers are rejected
await assertSucceeds(updateDoc(room(host), { phase: "reveal" }));
await assertFails(setDoc(answer(p1, "p1"), { gen: 1, round: 2, text: "late", at: 3 }));

await env.cleanup();
console.log("only-one rules: all checks passed");
