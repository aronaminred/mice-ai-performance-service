import "server-only";

import { randomUUID } from "crypto";

import { getAdminFirestore } from "@/lib/firebase/admin";
import { createReportItems, listReportItems } from "@/lib/firestore/report-items";
import { createReportShareConfig, getReportShareConfig } from "@/lib/firestore/report-share-configs";
import { createReportSnapshot, getReportSnapshot } from "@/lib/firestore/report-snapshots";
import {
  REPORTS_COLLECTION,
  type CreateReportInput,
  type ReportBundle,
  type ReportMeta,
} from "@/types/report";

const MOCK_REPORTS: Record<string, ReportMeta> = {};

function now() {
  return new Date().toISOString();
}

function buildReportId() {
  return `rpt_${randomUUID().slice(0, 8)}`;
}

export async function listReportsForUser(userId: string) {
  const db = getAdminFirestore();

  if (!db) {
    return {
      items: Object.values(MOCK_REPORTS)
        .filter((report) => report.owner_user_id === userId || report.target_user_id === userId)
        .sort((a, b) => b.generated_at.localeCompare(a.generated_at)),
      isMock: true,
    };
  }

  const snapshot = await db
    .collection(REPORTS_COLLECTION)
    .where("owner_user_id", "==", userId)
    .orderBy("generated_at", "desc")
    .get();

  return {
    items: snapshot.docs.map((doc) => doc.data() as ReportMeta),
    isMock: false,
  };
}

export async function createReport(input: CreateReportInput) {
  const reportId = buildReportId();
  const timestamp = now();

  const report: ReportMeta = {
    report_id: reportId,
    owner_user_id: input.owner_user_id,
    target_user_id: input.target_user_id,
    generated_by: input.generated_by,
    report_type: input.report_type,
    title: input.title,
    description: input.description ?? "",
    pdf_url: null,
    version: 1,
    status: "ready",
    includeHrFeedback: input.includeHrFeedback,
    generated_at: timestamp,
    last_refreshed_at: timestamp,
    expires_at: input.expiresAt,
    visibility: input.shareEnabled ? "shared" : "private",
    snapshot_version: "snapshot_v1",
    template_version: input.templateVersion,
    masking_policy_id: input.maskingPolicyId,
    default_visibility_scope: input.publicScope,
  };

  const sectionItems = input.selectedSections.map((section) => ({
    itemKey: `section:${section.sectionType}`,
    enabled: section.enabled,
    order: section.order,
    sectionType: section.sectionType,
    sourcePerformanceId: null,
    title: section.title,
    includeStar: false,
    includeAttachments: false,
    includeMetadata: true,
  }));

  const performanceItems = input.selectedItems.map((item) => ({
    itemKey: `performance:${item.performanceId}`,
    enabled: item.enabled,
    order: item.order,
    sectionType: "performance_item" as const,
    sourcePerformanceId: item.performanceId,
    title: item.title,
    includeStar: item.includeStar,
    includeAttachments: item.includeAttachments,
    includeMetadata: item.includeMetadata,
  }));

  const db = getAdminFirestore();

  if (!db) {
    MOCK_REPORTS[report.report_id] = report;
  } else {
    await db.collection(REPORTS_COLLECTION).doc(report.report_id).set(report);
  }

  const reportItemsResult = await createReportItems(report.report_id, [
    ...sectionItems,
    ...performanceItems,
  ]);

  const shareResult = await createReportShareConfig(report.report_id, {
    shareEnabled: input.shareEnabled,
    shareMode: input.shareMode,
    visibilityScope: input.publicScope,
    allowPreview: input.shareEnabled,
    allowDownload: input.shareEnabled,
    expiresAt: input.expiresAt,
    maskingPolicyId: input.maskingPolicyId,
    createdBy: input.generated_by,
  });

  const snapshotResult = await createReportSnapshot({
    reportId: report.report_id,
    targetUserId: input.target_user_id,
    generatedBy: input.generated_by,
    maskingPolicyId: input.maskingPolicyId,
    defaultVisibilityScope: input.publicScope,
    defaultExpiresAt: input.expiresAt,
    templateVersion: input.templateVersion,
    items: reportItemsResult.items,
    hrFeedbackInput: input.hrFeedbackInput,
  });

  return {
    report,
    items: reportItemsResult.items,
    shareConfig: shareResult.shareConfig,
    snapshot: snapshotResult.snapshot,
    isMock: !db || reportItemsResult.isMock || shareResult.isMock || snapshotResult.isMock,
  };
}

export async function getReportById(reportId: string) {
  const db = getAdminFirestore();

  if (!db) {
    return MOCK_REPORTS[reportId] ?? null;
  }

  const snapshot = await db.collection(REPORTS_COLLECTION).doc(reportId).get();
  return snapshot.exists ? (snapshot.data() as ReportMeta) : null;
}

export async function updateReportPdfUrl(reportId: string, pdfUrl: string | null) {
  const db = getAdminFirestore();

  if (!db) {
    if (MOCK_REPORTS[reportId]) {
      MOCK_REPORTS[reportId].pdf_url = pdfUrl;
      MOCK_REPORTS[reportId].last_refreshed_at = now();
    }
    return;
  }

  await db.collection(REPORTS_COLLECTION).doc(reportId).update({
    pdf_url: pdfUrl,
    last_refreshed_at: now(),
  });
}

export async function getReportBundle(reportId: string) {
  const report = await getReportById(reportId);

  if (!report) {
    return null;
  }

  const [items, shareConfig, snapshot] = await Promise.all([
    listReportItems(reportId),
    getReportShareConfig(reportId),
    getReportSnapshot(reportId),
  ]);

  return {
    report,
    items,
    shareConfig,
    snapshot,
    isMock: !getAdminFirestore(),
  } satisfies ReportBundle;
}
