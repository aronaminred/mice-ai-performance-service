import "server-only";

import { randomUUID } from "crypto";

import { getAdminFirestore } from "@/lib/firebase/admin";
import type { ApprovalLog } from "@/types/performance";

const APPROVAL_LOGS_COLLECTION = "approval_logs";

const MOCK_APPROVAL_LOGS: Record<string, ApprovalLog> = {};

function now() {
  return new Date().toISOString();
}

function buildApprovalLogId(performanceId: string) {
  return `apl_${performanceId}_${randomUUID().slice(0, 8)}`;
}

export async function createApprovalLog(
  input: Omit<ApprovalLog, "log_id" | "created_at">,
) {
  const log: ApprovalLog = {
    log_id: buildApprovalLogId(input.performance_id),
    created_at: now(),
    ...input,
  };

  const db = getAdminFirestore();

  if (!db) {
    MOCK_APPROVAL_LOGS[log.log_id] = log;
    return { log, isMock: true };
  }

  await db.collection(APPROVAL_LOGS_COLLECTION).doc(log.log_id).set(log);
  return { log, isMock: false };
}

export async function listApprovalLogsForPerformance(performanceId: string) {
  const db = getAdminFirestore();

  if (!db) {
    return Object.values(MOCK_APPROVAL_LOGS)
      .filter((log) => log.performance_id === performanceId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  const snapshot = await db
    .collection(APPROVAL_LOGS_COLLECTION)
    .where("performance_id", "==", performanceId)
    .orderBy("created_at", "desc")
    .get();

  return snapshot.docs.map((doc) => doc.data() as ApprovalLog);
}
