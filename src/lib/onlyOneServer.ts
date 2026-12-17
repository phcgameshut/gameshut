import crypto from "crypto";

export const ROOMS = "only_one_rooms";

// Public web API key of the same Firebase project (not a secret).
const WEB_API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyARShB6JjstbMW_yptcOtBEcepbbG73plg";

// Verifies the Firebase ID token in "Authorization: Bearer <token>". Returns the uid or null.
// Google's Identity Toolkit validates the token (signature, expiry, project) and returns the account.
// We use this instead of firebase-admin/auth, which failed to load on Vercel.
export async function verifyCaller(req: Request): Promise<string | null> {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;
  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${WEB_API_KEY}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idToken: token }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    const uid = data?.users?.[0]?.localId;
    return typeof uid === "string" && uid ? uid : null;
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
