import "server-only";

import { getAdminFirestore } from "@/lib/firebase/admin";
import {
  buildShareTokenHint,
  generateShareToken,
  hashShareToken,
} from "@/lib/report/share-token";
import {
  REPORT_SHARE_CONFIGS_COLLECTION,
  type ReportShareConfig,
  type ShareMode,
  type ShareScope,
  type ShareStatus,
} from "@/types/report";

const MOCK_REPORT_SHARE_CONFIGS: Record<string, ReportShareConfig> = {};

function now() {
  return new Date().toISOString();
}

function buildShareConfigId(reportId: string) {
  return `rsc_${reportId}`;
}

function computeShareStatus(config: Pick<ReportShareConfig, "shareEnabled" | "shareStatus" | "revokedAt" | "expiresAt">): ShareStatus {
  if (config.revokedAt) {
    return "revoked";
  }

  if (!config.shareEnabled) {
    return "inactive";
  }

  if (config.expiresAt && Date.parse(config.expiresAt) <= Date.now()) {
    return "expired";
  }

  return config.shareStatus === "inactive" ? "inactive" : "active";
}

function normalizeShareConfig(config: ReportShareConfig) {
  return {
    ...config,
    shareStatus: computeShareStatus(config),
  } satisfies ReportShareConfig;
}

async function persistShareConfig(config: ReportShareConfig) {
  const db = getAdminFirestore();

  if (!db) {
    MOCK_REPORT_SHARE_CONFIGS[config.share_config_id] = config;
    return { shareConfig: config, isMock: true };
  }

  await db.collection(REPORT_SHARE_CONFIGS_COLLECTION).doc(config.share_config_id).set(config);
  return { shareConfig: config, isMock: false };
}

export async function createReportShareConfig(
  reportId: string,
  input: {
    shareEnabled: boolean;
    shareMode: ShareMode;
    visibilityScope: ShareScope;
    allowPreview: boolean;
    allowDownload: boolean;
    expiresAt: string | null;
    maskingPolicyId: string;
    createdBy: string;
  },
) {
  return upsertReportShareConfig(reportId, input, { rotateToken: input.shareEnabled });
}

export async function upsertReportShareConfig(
  reportId: string,
  input: {
    shareEnabled: boolean;
    shareMode: ShareMode;
    visibilityScope: ShareScope;
    allowPreview: boolean;
    allowDownload: boolean;
    expiresAt: string | null;
    maskingPolicyId: string;
    createdBy: string;
  },
  options?: {
    rotateToken?: boolean;
  },
) {
  const timestamp = now();
  const existing = await getReportShareConfig(reportId);
  const shouldRotateToken = Boolean(input.shareEnabled && options?.rotateToken);
  const rawToken = shouldRotateToken ? generateShareToken() : null;

  const next: ReportShareConfig = normalizeShareConfig({
    share_config_id: existing?.share_config_id ?? buildShareConfigId(reportId),
    report_id: reportId,
    shareEnabled: input.shareEnabled,
    shareMode: input.shareMode,
    visibilityScope: input.visibilityScope,
    allowPreview: input.allowPreview,
    allowDownload: input.allowDownload,
    expiresAt: input.expiresAt,
    tokenHash: rawToken ? hashShareToken(rawToken) : (input.shareEnabled ? existing?.tokenHash ?? null : null),
    tokenHint: rawToken ? buildShareTokenHint(rawToken) : (input.shareEnabled ? existing?.tokenHint ?? null : null),
    lastIssuedAt: rawToken ? timestamp : (input.shareEnabled ? existing?.lastIssuedAt ?? null : null),
    revokedAt: input.shareEnabled ? null : existing?.revokedAt ?? null,
    maskingPolicyId: input.maskingPolicyId,
    shareStatus: input.shareEnabled ? "active" : "inactive",
    created_by: existing?.created_by ?? input.createdBy,
    created_at: existing?.created_at ?? timestamp,
    updated_at: timestamp,
  });

  const persisted = await persistShareConfig(next);

  return {
    ...persisted,
    rawToken,
  };
}

export async function revokeReportShareConfig(reportId: string) {
  const existing = await getReportShareConfig(reportId);

  if (!existing) {
    return null;
  }

  const revoked = normalizeShareConfig({
    ...existing,
    shareEnabled: false,
    shareStatus: "revoked",
    revokedAt: now(),
    updated_at: now(),
  });

  await persistShareConfig(revoked);
  return revoked;
}

export async function getReportShareConfig(reportId: string) {
  const db = getAdminFirestore();

  if (!db) {
    const config =
      Object.values(MOCK_REPORT_SHARE_CONFIGS).find((item) => item.report_id === reportId) ?? null;
    return config ? normalizeShareConfig(config) : null;
  }

  const snapshot = await db
    .collection(REPORT_SHARE_CONFIGS_COLLECTION)
    .where("report_id", "==", reportId)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  return normalizeShareConfig(snapshot.docs[0].data() as ReportShareConfig);
}

export async function getReportShareConfigByToken(token: string) {
  const tokenHash = hashShareToken(token);
  const db = getAdminFirestore();

  if (!db) {
    const config =
      Object.values(MOCK_REPORT_SHARE_CONFIGS).find((item) => item.tokenHash === tokenHash) ?? null;
    return {
      shareConfig: config ? normalizeShareConfig(config) : null,
      tokenHash,
      isMock: true,
    };
  }

  const snapshot = await db
    .collection(REPORT_SHARE_CONFIGS_COLLECTION)
    .where("tokenHash", "==", tokenHash)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return { shareConfig: null, tokenHash, isMock: false };
  }

  return {
    shareConfig: normalizeShareConfig(snapshot.docs[0].data() as ReportShareConfig),
    tokenHash,
    isMock: false,
  };
}

export function getEffectiveShareStatus(config: ReportShareConfig | null) {
  return config ? computeShareStatus(config) : "inactive";
}
