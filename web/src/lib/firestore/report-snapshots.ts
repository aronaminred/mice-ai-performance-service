import "server-only";

import { getAdminFirestore } from "@/lib/firebase/admin";
import { getLatestPerformanceStar } from "@/lib/firestore/performance-star";
import { getPerformanceDetail } from "@/lib/firestore/performance-details";
import { getPerformanceById } from "@/lib/firestore/performances";
import {
  getUserDocumentById,
  getUserProfileDocumentByUserId,
} from "@/lib/firestore/user-profiles";
import {
  REPORT_SNAPSHOTS_COLLECTION,
  type CreateReportInput,
  type ReportItem,
  type ReportSnapshot,
} from "@/types/report";

const MOCK_REPORT_SNAPSHOTS: Record<string, ReportSnapshot> = {};

function now() {
  return new Date().toISOString();
}

function pickTopKeywords(values: string[]) {
  const counts = new Map<string, number>();
  for (const value of values) {
    const normalized = value.trim();
    if (!normalized) {
      continue;
    }
    counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([keyword]) => keyword);
}

export async function createReportSnapshot(input: {
  reportId: string;
  targetUserId: string;
  generatedBy: string;
  maskingPolicyId: string;
  defaultVisibilityScope: CreateReportInput["publicScope"];
  defaultExpiresAt: string | null;
  templateVersion: string;
  items: ReportItem[];
  hrFeedbackInput: CreateReportInput["hrFeedbackInput"];
}) {
  const [userDoc, profileDoc] = await Promise.all([
    getUserDocumentById(input.targetUserId),
    getUserProfileDocumentByUserId(input.targetUserId),
  ]);

  const performanceItems = input.items
    .filter((item) => item.sectionType === "performance_item")
    .sort((a, b) => a.order - b.order);

  const selectedPerformanceSnapshots = await Promise.all(
    performanceItems.map(async (item) => {
      const performance = item.sourcePerformanceId
        ? await getPerformanceById(item.sourcePerformanceId)
        : null;

      if (!performance) {
        return null;
      }

      const [detail, star] = await Promise.all([
        getPerformanceDetail(performance.performance_id),
        item.includeStar ? getLatestPerformanceStar(performance.performance_id) : Promise.resolve(null),
      ]);

      return {
        performance,
        detail,
        star,
        enabled: item.enabled,
        includeStar: item.includeStar,
        includeAttachments: item.includeAttachments,
        includeMetadata: item.includeMetadata,
        itemKey: item.itemKey,
        order: item.order,
      };
    }),
  );

  const enabledSnapshots = selectedPerformanceSnapshots.filter(
    (snapshot): snapshot is NonNullable<typeof snapshot> => snapshot !== null,
  );

  const countsByType = enabledSnapshots.reduce<Record<string, number>>((acc, snapshot) => {
    if (!snapshot.enabled) {
      return acc;
    }
    acc[snapshot.performance.performance_type] =
      (acc[snapshot.performance.performance_type] ?? 0) + 1;
    return acc;
  }, {});

  const snapshot: ReportSnapshot = {
    report_id: input.reportId,
    profileSnapshot: {
      user: {
        user_id: userDoc?.user_id ?? input.targetUserId,
        name: userDoc?.name ?? "Unknown Student",
        email: userDoc?.email ?? "",
        department: userDoc?.department ?? "",
        track: userDoc?.track ?? "",
      },
      student_no: profileDoc?.student_no ?? "",
      grade_level: profileDoc?.grade_level ?? "",
      advisor_professor_id: profileDoc?.advisor_professor_id ?? "",
      phone: userDoc?.phone ?? "",
    },
    selectedPerformanceSnapshots: enabledSnapshots,
    reportItemsSnapshot: input.items,
    hrFeedbackSnapshot: {
      enabled: input.items.some((item) => item.sectionType === "hr_feedback" && item.enabled),
      strengths: input.hrFeedbackInput.strengths,
      improvement_points: input.hrFeedbackInput.improvement_points,
      recommended_career_paths: input.hrFeedbackInput.recommended_career_paths,
      overall_comment: input.hrFeedbackInput.overall_comment,
    },
    metadataSnapshot: {
      report_id: input.reportId,
      generated_at: now(),
      generated_by: input.generatedBy,
      template_version: input.templateVersion,
      masking_policy_id: input.maskingPolicyId,
      default_visibility_scope: input.defaultVisibilityScope,
      default_expires_at: input.defaultExpiresAt,
    },
    preview_summary: {
      counts_by_type: countsByType,
      representative_keywords: pickTopKeywords(
        enabledSnapshots
          .filter((snapshot) => snapshot.enabled)
          .flatMap((snapshot) => snapshot.performance.tags),
      ),
    },
    created_at: now(),
    updated_at: now(),
  };

  const db = getAdminFirestore();

  if (!db) {
    MOCK_REPORT_SNAPSHOTS[input.reportId] = snapshot;
    return { snapshot, isMock: true };
  }

  await db.collection(REPORT_SNAPSHOTS_COLLECTION).doc(input.reportId).set(snapshot);
  return { snapshot, isMock: false };
}

export async function getReportSnapshot(reportId: string) {
  const db = getAdminFirestore();

  if (!db) {
    return MOCK_REPORT_SNAPSHOTS[reportId] ?? null;
  }

  const snapshot = await db.collection(REPORT_SNAPSHOTS_COLLECTION).doc(reportId).get();
  return snapshot.exists ? (snapshot.data() as ReportSnapshot) : null;
}
