"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
} from "firebase/auth";

function getFirebaseConfig() {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
  };
}

function getFirebaseClientApp(): FirebaseApp {
  const config = getFirebaseConfig();
  if (!config.apiKey || !config.projectId) {
    throw new Error("Missing Firebase client configuration in environment.");
  }
  return getApps().length ? getApp() : initializeApp(config);
}

function getFirebaseClientAuth(): Auth {
  return getAuth(getFirebaseClientApp());
}

export async function signInWithGoogle(): Promise<{
  idToken: string;
  email: string;
  displayName: string;
} | null> {
  const auth = getFirebaseClientAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  try {
    const cred = await signInWithPopup(auth, provider);
    const idToken = await cred.user.getIdToken();
    return {
      idToken,
      email: cred.user.email || "",
      displayName: cred.user.displayName || "",
    };
  } catch (err) {
    const code = (err as { code?: string })?.code || "";
    if (code === "auth/popup-blocked") {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function consumeGoogleRedirectResult(): Promise<string | null> {
  try {
    const config = getFirebaseConfig();
    if (!config.apiKey || !config.projectId) return null;
    const auth = getFirebaseClientAuth();
    const res = await getRedirectResult(auth);
    if (!res?.user) return null;
    return res.user.getIdToken();
  } catch {
    return null;
  }
}

export async function signOutFirebase(): Promise<void> {
  try {
    const config = getFirebaseConfig();
    if (!config.apiKey || !config.projectId) return;
    await signOut(getFirebaseClientAuth());
  } catch {
    // Ignore client Firebase signout issues; server session cookie is still cleared.
  }
}
