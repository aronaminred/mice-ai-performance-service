import "server-only";

import { getAdminFirestore } from "@/lib/firebase/admin";
import type { UserDocument } from "@/types/auth";
import type { UserProfileDocument } from "@/types/report";

const MOCK_USERS: Record<string, UserDocument> = {
  "student-demo": {
    user_id: "student-demo",
    role: "student",
    name: "Student Demo",
    email: "student@example.edu",
    phone: "010-1234-5678",
    department: "Design Engineering",
    track: "AI Content Planning",
  },
};

const MOCK_USER_PROFILES: Record<string, UserProfileDocument> = {
  "student-demo": {
    profile_id: "upr-student-demo",
    user_id: "student-demo",
    student_no: "20261234",
    grade_level: "3rd year",
    advisor_professor_id: "professor-demo",
  },
};

export async function getUserDocumentById(userId: string) {
  const db = getAdminFirestore();

  if (!db) {
    return MOCK_USERS[userId] ?? null;
  }

  const snapshot = await db.collection("users").doc(userId).get();
  return snapshot.exists ? (snapshot.data() as UserDocument) : null;
}

export async function getUserProfileDocumentByUserId(userId: string) {
  const db = getAdminFirestore();

  if (!db) {
    return MOCK_USER_PROFILES[userId] ?? null;
  }

  const snapshot = await db
    .collection("user_profiles")
    .where("user_id", "==", userId)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  return snapshot.docs[0].data() as UserProfileDocument;
}
