import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { isAppRole } from "@/lib/auth/roles";
import { getAdminAuth, getAdminFirestore } from "@/lib/firebase/admin";
import type { AppUser, UserDocument } from "@/types/auth";

async function getUserDocument(uid: string) {
  const db = getAdminFirestore();

  if (!db) {
    return null;
  }

  const snapshot = await db.collection("users").doc(uid).get();
  return snapshot.exists ? (snapshot.data() as UserDocument) : null;
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const adminAuth = getAdminAuth();

  if (!sessionCookie || !adminAuth) {
    return null;
  }

  try {
    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie, true);
    const userDoc = await getUserDocument(decodedToken.uid);
    const roleCandidate =
      typeof decodedToken.role === "string" ? decodedToken.role : userDoc?.role;

    if (!isAppRole(roleCandidate)) {
      return null;
    }

    return {
      uid: decodedToken.uid,
      name: userDoc?.name ?? decodedToken.name ?? decodedToken.email ?? "Unknown user",
      email: userDoc?.email ?? decodedToken.email ?? "",
      role: roleCandidate,
    } satisfies AppUser;
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}
