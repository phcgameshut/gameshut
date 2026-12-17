import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged, type Auth, type User } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// Firebase *client* SDK for the browser. It talks to the same Firestore project the server
// already uses. Everything a browser may touch is locked down by firestore.rules.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function getFirebaseApp(): FirebaseApp {
  return getApps().length ? getApp() : initializeApp(config);
}
export const getClientDb = (): Firestore => getFirestore(getFirebaseApp());
export const getClientAuth = (): Auth => getAuth(getFirebaseApp());

// Anonymous sign-in. The uid is stored by Firebase in the browser, so a reload keeps the same player.
export async function ensureUser(): Promise<User> {
  const auth = getClientAuth();
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser;
  const cred = await signInAnonymously(auth);
  return cred.user;
}
export { onAuthStateChanged };
