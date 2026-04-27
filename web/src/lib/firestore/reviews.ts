import "server-only";

import { getAdminFirestore } from "@/lib/firebase/admin";
import {
  createApprovalLog,
  listApprovalLogsForPerformance,
} from "@/lib/firestore/approval-logs";
import {
  getPerformanceBundleById,
  getPerformanceById,
  updatePerformanceStatus,
} from "@/lib/firestore/performances";
import {
  canAssistantReviewTransition,
  getAssistantReviewNextStatus,
  isAssistantReviewableStatus,
  PERFORMANCE_COLLECTION,
  PERFORMANCE_STATUS_LABELS,
  type ApprovalLog,
  type AssistantReviewAction,
  type PerformanceBase,
} from "@/types/performance";

type ReviewQueueItem = PerformanceBase & {
  review_state_label: string;
};

const MOCK_REVIEW_QUEUE_IDS = ["pfm-demo-project"];

function now() {
  return new Date().toISOString();
}

function getReviewStateLabel(status: PerformanceBase["status"]) {
  return PERFORMANCE_STATUS_LABELS[status];
}

export async function listReviewQueue() {
  const db = getAdminFirestore();

  if (!db) {
    const items: ReviewQueueItem[] = [];

    for (const performanceId of MOCK_REVIEW_QUEUE_IDS) {
      const performance = await getPerformanceById(performanceId);
      if (performance && isAssistantReviewableStatus(performance.status)) {
        items.push({
          ...performance,
          review_state_label: getReviewStateLabel(performance.status),
        });
      }
    }

    return { items, isMock: true };
  }

  const snapshot = await db
    .collection(PERFORMANCE_COLLECTION)
    .where("status", "==", "submitted")
    .where("soft_deleted", "==", false)
    .get();

  const items = snapshot.docs
    .map((doc) => doc.data() as PerformanceBase)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .map((performance) => ({
      ...performance,
      review_state_label: getReviewStateLabel(performance.status),
    }));

  return { items, isMock: false };
}

export async function getReviewDetail(performanceId: string, viewerUserId: string) {
  const bundle = await getPerformanceBundleById(performanceId, viewerUserId);

  if (!bundle) {
    return null;
  }

  const logs = await listApprovalLogsForPerformance(performanceId);

  return {
    ...bundle,
    logs,
    canReview: isAssistantReviewableStatus(bundle.performance.status),
  };
}

export interface ReviewPerformanceInput {
  performanceId: string;
  actorUserId: string;
  action: AssistantReviewAction;
  comment: string;
}

export async function reviewPerformance(input: ReviewPerformanceInput) {
  const performance = await getPerformanceById(input.performanceId);

  if (!performance) {
    throw new Error("Performance not found");
  }

  if (!canAssistantReviewTransition(performance.status, input.action)) {
    throw new Error("Invalid review transition");
  }

  const nextStatus = getAssistantReviewNextStatus(input.action);
  const timestamp = now();

  const approvalLogInput: Omit<ApprovalLog, "log_id" | "created_at"> = {
    performance_id: performance.performance_id,
    actor_user_id: input.actorUserId,
    action: input.action,
    comment: input.comment.trim(),
    from_status: performance.status,
    to_status: nextStatus,
  };

  const updatedPerformance = await updatePerformanceStatus(performance.performance_id, {
    nextStatus,
    actorUserId: input.actorUserId,
    approvedAt: nextStatus === "approved" ? timestamp : null,
  });

  const { isMock } = await createApprovalLog(approvalLogInput);

  return {
    performance:
      updatedPerformance ??
      ({
        ...performance,
        status: nextStatus,
        updated_at: timestamp,
        updated_by: input.actorUserId,
        approved_at: nextStatus === "approved" ? timestamp : null,
      } as PerformanceBase),
    isMock,
  };
}
