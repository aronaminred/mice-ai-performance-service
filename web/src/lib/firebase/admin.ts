import "server-only";

import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function getPrivateKey() {
  const raw = process.env.FIREBASE_PRIVATE_KEY;

  if (!raw || raw === "REPLACE_ME") {
    return null;
  }

  return raw.replace(/\\n/g, "\n");
}

export function isFirebaseAdminConfigured() {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_PROJECT_ID !== "REPLACE_ME" &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_CLIENT_EMAIL !== "REPLACE_ME" &&
      getPrivateKey(),
  );
}

export function getAdminFirestore() {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  const app =
    getApps().length > 0
      ? getApp()
      : initializeApp({
          credential: cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: getPrivateKey()!,
          }),
        });

  return getFirestore(app);
}

export function getAdminAuth() {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  const app =
    getApps().length > 0
      ? getApp()
      : initializeApp({
          credential: cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: getPrivateKey()!,
          }),
        });

  return getAuth(app);
}
