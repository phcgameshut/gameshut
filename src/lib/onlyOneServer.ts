import { getAuth } from "firebase-admin/auth";
import { getFirestoreDb } from "@/lib/serverDb";
import crypto from "crypto";

export const ROOMS = "only_one_rooms";

// Verifies the Firebase ID token in "Authorization: Bearer <token>". Returns the uid or null.
export async function verifyCaller(req: Request): Promise<string | null> {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;
  try {
    getFirestoreDb(); // makes sure the admin app is initialised
    const decoded = await getAuth().verifyIdToken(token);
    return decoded.uid;
  } catch {
    return null;
  }
}

// The admin access code is checked on the server only. Set ONLY_ONE_ADMIN_CODE in the environment to change it.
export function adminCodeMatches(input: unknown): boolean {
  const expected = process.env.ONLY_ONE_ADMIN_CODE || "GAMESHUT2026";
  if (typeof input !== "string") return false;
  const a = crypto.createHash("sha256").update(input).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

// No 0/O/1/I/L so codes are easy to read out loud.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function makeRoomCode(len = 4): string {
  let s = "";
  const bytes = crypto.randomBytes(len);
  for (let i = 0; i < len; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return s;
}
