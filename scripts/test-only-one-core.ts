// Run with: npx tsx scripts/test-only-one-core.ts
import assert from "node:assert/strict";
import { CATS, norm, keyMap, scoreRound, ROUNDS } from "../src/lib/games/onlyOneCore";

const rainbow   = CATS.find(c => c[0] === "Colors of the rainbow")!;
const continents = CATS.find(c => c[0] === "Continents")!;
const ans = (uid: string, text: string) => ({ uid, name: uid, text });
const by = (rs: ReturnType<typeof scoreRound>, uid: string) => rs.find(r => r.uid === uid)!;

assert.equal(CATS.length, 133, "133 categories (100 general + 33 finance)");
assert.ok(CATS.length >= ROUNDS);
CATS.forEach(c => assert.ok(keyMap(c).main.length > 0, "category has answers: " + c[0]));

// "Red", "RED" and " red " are the same answer -> they cancel out.
let r = scoreRound(rainbow, [ans("a", "Red"), ans("b", "RED"), ans("c", " red "), ans("d", "blue")]);
assert.deepEqual(["a", "b", "c"].map(u => by(r, u).status), ["dup", "dup", "dup"]);
assert.equal(by(r, "a").points + by(r, "b").points + by(r, "c").points, 0);
assert.equal(by(r, "d").status, "unique");
assert.equal(by(r, "d").points, 1);

// Misspelling is a different answer and is not on the list.
r = scoreRound(rainbow, [ans("a", "Voilet"), ans("b", "Violet")]);
assert.equal(by(r, "a").status, "invalid");
assert.equal(by(r, "a").points, 0);
assert.equal(by(r, "b").status, "unique");
assert.equal(by(r, "b").points, 1);
assert.notEqual(norm("Voilet"), norm("Violet"));

// Empty / missing answer.
r = scoreRound(rainbow, [ans("a", ""), ans("b", "   ")]);
assert.equal(by(r, "a").status, "none");
assert.equal(by(r, "b").points, 0);

// Aliases count as the same answer (main|alias).
r = scoreRound(continents, [ans("a", "Oceania"), ans("b", "Australia"), ans("c", "asia")]);
assert.equal(by(r, "a").status, "dup");
assert.equal(by(r, "b").status, "dup");
assert.equal(by(r, "c").points, 1);

// Accents, hyphens and trailing punctuation are ignored.
assert.equal(norm("  Côte d’Ivoire! "), "cote d'ivoire");
assert.equal(norm("north-east"), "north east");

console.log("onlyOneCore: all checks passed");
