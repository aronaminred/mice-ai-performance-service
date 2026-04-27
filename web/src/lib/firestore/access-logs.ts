import "server-only";

import { randomUUID } from "crypto";

import { getAdminFirestore } from "@/lib/firebase/admin";
import {
  ACCESS_LOGS_COLLECTION,
  type AccessLog,
  type AccessLogActionType,
  type AccessLogResult,
} from "@/types/report";

const MOCK_ACCESS_LOGS: Record<string, AccessLog> = {};

function now() {
  return new Date().toISOString();
}

function buildAccessLogId() {
  return `acl_${randomUUID().slice(0, 10)}`;
}

export async function recordAccessLog(input: {
  reportId: string | null;
  shareConfigId: string | null;
  tokenHash: string | null;
  actionType: AccessLogActionType;
  ipHash: string | null;
  userAgentSummary: string;
  referrer: string | null;
  result: AccessLogResult;
}) {
  const log: AccessLog = {
    access_log_id: buildAccessLogId(),
    report_id: input.reportId,
    share_config_id: input.shareConfigId,
    tokenHash: input.tokenHash,
    accessed_at: now(),
    actionType: input.actionType,
    ipHash: input.ipHash,
    userAgentSummary: input.userAgentSummary,
    referrer: input.referrer,
    result: input.result,
  };

  const db = getAdminFirestore();

  if (!db) {
    MOCK_ACCESS_LOGS[log.access_log_id] = log;
    return { log, isMock: true };
  }

  await db.collection(ACCESS_LOGS_COLLECTION).doc(log.access_log_id).set(log);
  return { log, isMock: false };
}

export async function listAccessLogsForReport(reportId: string) {
  const db = getAdminFirestore();

  if (!db) {
    return Object.values(MOCK_ACCESS_LOGS)
      .filter((log) => log.report_id === reportId)
      .sort((a, b) => b.accessed_at.localeCompare(a.accessed_at));
  }

  const snapshot = await db
    .collection(ACCESS_LOGS_COLLECTION)
    .where("report_id", "==", reportId)
    .orderBy("accessed_at", "desc")
    .limit(20)
    .get();

  return snapshot.docs.map((doc) => doc.data() as AccessLog);
}
