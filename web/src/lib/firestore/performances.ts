import "server-only";

import { randomUUID } from "crypto";

import { getAdminFirestore } from "@/lib/firebase/admin";
import { createApprovalLog } from "@/lib/firestore/approval-logs";
import {
  getPerformanceDetail,
  upsertPerformanceDetail,
} from "@/lib/firestore/performance-details";
import { getLatestPerformanceStar } from "@/lib/firestore/performance-star";
import {
  canStudentSubmitTransition,
  getStudentSubmitNextStatus,
  isPerformanceStatusEditableByStudent,
  PERFORMANCE_COLLECTION,
  PERFORMANCE_TYPE_LABELS,
  type PerformanceBase,
  type PerformanceBundle,
  type PerformanceListItem,
  type PerformanceStatus,
  type PerformanceType,
  type SavePerformanceInput,
} from "@/types/performance";

const MOCK_PERFORMANCES: PerformanceBase[] = [
  {
    performance_id: "pfm-demo-paper",
    owner_user_id: "student-demo",
    performance_type: "paper",
    subtype: "journal",
    title: "AI Planning Paper Draft",
    summary: "Draft performance ready for student editing and first submission.",
    status: "draft",
    visibility: "private",
    occurred_at: "2026-04-10",
    start_date: null,
    end_date: null,
    semester: "2026-1",
    academic_year: 2026,
    related_course_ids: [],
    related_company_ids: [],
    related_user_ids: ["student-demo"],
    advisor_professor_ids: ["professor-demo"],
    tags: ["AI_CONTENT"],
    attachment_ids: [],
    latest_star_id: "str-pfm-demo-paper-v1",
    quality_score: null,
    completeness_score: 42,
    created_by: "student-demo",
    updated_by: "student-demo",
    created_at: "2026-04-20T03:10:00.000Z",
    updated_at: "2026-04-20T03:15:00.000Z",
    submitted_at: null,
    approved_at: null,
    schema_version: "1.0.0",
    soft_deleted: false,
  },
  {
    performance_id: "pfm-demo-project",
    owner_user_id: "student-demo",
    performance_type: "industry_project",
    subtype: "course_linked",
    title: "Industry Collaboration Content Project",
    summary: "Submitted project waiting for assistant review.",
    status: "submitted",
    visibility: "report_only",
    occurred_at: "2026-04-22",
    start_date: "2026-03-02",
    end_date: "2026-04-10",
    semester: "2026-1",
    academic_year: 2026,
    related_course_ids: ["course-demo-01"],
    related_company_ids: ["company-demo-01"],
    related_user_ids: ["student-demo"],
    advisor_professor_ids: ["professor-demo"],
    tags: ["COMMUNICATION"],
    attachment_ids: [],
    latest_star_id: null,
    quality_score: 81,
    completeness_score: 88,
    created_by: "student-demo",
    updated_by: "student-demo",
    created_at: "2026-04-22T09:00:00.000Z",
    updated_at: "2026-04-23T10:00:00.000Z",
    submitted_at: "2026-04-23T10:00:00.000Z",
    approved_at: null,
    schema_version: "1.0.0",
    soft_deleted: false,
  },
  {
    performance_id: "pfm-demo-report",
    owner_user_id: "student-demo",
    performance_type: "report",
    subtype: "capstone",
    title: "Capstone Outcome Revision",
    summary: "Revision requested by the assistant. Student can edit and resubmit.",
    status: "revision_requested",
    visibility: "private",
    occurred_at: "2026-04-18",
    start_date: null,
    end_date: null,
    semester: "2026-1",
    academic_year: 2026,
    related_course_ids: [],
    related_company_ids: [],
    related_user_ids: ["student-demo"],
    advisor_professor_ids: ["professor-demo"],
    tags: ["portfolio"],
    attachment_ids: [],
    latest_star_id: null,
    quality_score: 63,
    completeness_score: 71,
    created_by: "student-demo",
    updated_by: "assistant-demo",
    created_at: "2026-04-18T02:00:00.000Z",
    updated_at: "2026-04-24T12:30:00.000Z",
    submitted_at: "2026-04-21T08:10:00.000Z",
    approved_at: null,
    schema_version: "1.0.0",
    soft_deleted: false,
  },
];

function now() {
  return new Date().toISOString();
}

function buildPerformanceId() {
  return `pfm_${randomUUID().slice(0, 8)}`;
}

export function getPerformanceTypeLabel(type: PerformanceType) {
  return PERFORMANCE_TYPE_LABELS[type];
}

function buildPerformanceBase(
  input: SavePerformanceInput,
  performanceId: string,
  existing?: PerformanceBase | null,
) {
  const timestamp = now();
  return {
    performance_id: performanceId,
    owner_user_id: input.owner_user_id,
    performance_type: input.performance_type,
    subtype: input.subtype ?? null,
    title: input.title,
    summary: input.summary,
    status: existing?.status ?? "draft",
    visibility: input.visibility,
    occurred_at: input.occurred_at ?? null,
    start_date: input.start_date ?? null,
    end_date: input.end_date ?? null,
    semester: input.semester,
    academic_year: input.academic_year,
    related_course_ids: input.related_course_ids,
    related_company_ids: input.related_company_ids,
    related_user_ids: input.related_user_ids,
    advisor_professor_ids: input.advisor_professor_ids,
    tags: input.tags,
    attachment_ids: input.attachment_ids,
    latest_star_id: existing?.latest_star_id ?? null,
    quality_score: existing?.quality_score ?? null,
    completeness_score: existing?.completeness_score ?? null,
    created_by: existing?.created_by ?? input.actor_user_id,
    updated_by: input.actor_user_id,
    created_at: existing?.created_at ?? timestamp,
    updated_at: timestamp,
    submitted_at: existing?.submitted_at ?? null,
    approved_at: existing?.approved_at ?? null,
    schema_version: existing?.schema_version ?? "1.0.0",
    soft_deleted: existing?.soft_deleted ?? false,
  } satisfies PerformanceBase;
}

export async function listPerformancesForUser(userId: string) {
  const db = getAdminFirestore();

  if (!db) {
    return {
      items: MOCK_PERFORMANCES.filter(
        (performance) => performance.owner_user_id === userId && !performance.soft_deleted,
      ).map((performance) => ({
        ...performance,
        detail_preview: `${getPerformanceTypeLabel(performance.performance_type)} mock document`,
      })),
      isMock: true,
    };
  }

  const snapshot = await db
    .collection(PERFORMANCE_COLLECTION)
    .where("owner_user_id", "==", userId)
    .where("soft_deleted", "==", false)
    .orderBy("updated_at", "desc")
    .get();

  return {
    items: snapshot.docs.map((doc) => doc.data() as PerformanceListItem),
    isMock: false,
  };
}

export async function getPerformanceById(performanceId: string) {
  const db = getAdminFirestore();

  if (!db) {
    return MOCK_PERFORMANCES.find((performance) => performance.performance_id === performanceId) ?? null;
  }

  const snapshot = await db.collection(PERFORMANCE_COLLECTION).doc(performanceId).get();
  return snapshot.exists ? (snapshot.data() as PerformanceBase) : null;
}

export async function getPerformanceBundleById(performanceId: string, userId: string) {
  const performance = await getPerformanceById(performanceId);

  if (!performance) {
    return null;
  }

  const [detail, star] = await Promise.all([
    getPerformanceDetail(performanceId),
    getLatestPerformanceStar(performanceId),
  ]);

  return {
    performance,
    detail,
    star,
    canEdit:
      performance.owner_user_id === userId &&
      isPerformanceStatusEditableByStudent(performance.status),
    isMock: !getAdminFirestore(),
  } satisfies PerformanceBundle;
}

export async function savePerformanceDraft(input: SavePerformanceInput) {
  const existing = input.performance_id
    ? await getPerformanceById(input.performance_id)
    : null;

  if (existing) {
    if (existing.owner_user_id !== input.actor_user_id) {
      throw new Error("You can only edit your own performance");
    }

    if (!isPerformanceStatusEditableByStudent(existing.status)) {
      throw new Error("This performance is locked for student edits");
    }
  }

  const performanceId = existing?.performance_id ?? buildPerformanceId();
  const performance = buildPerformanceBase(input, performanceId, existing);
  const detailResult = await upsertPerformanceDetail({
    performanceId,
    performanceType: input.performance_type,
    payload: input.detail_payload,
  });

  const db = getAdminFirestore();

  if (!db) {
    const existingIndex = MOCK_PERFORMANCES.findIndex(
      (item) => item.performance_id === performanceId,
    );

    if (existingIndex >= 0) {
      MOCK_PERFORMANCES[existingIndex] = performance;
    } else {
      MOCK_PERFORMANCES.push(performance);
    }

    return { performance, detail: detailResult.detail, isMock: true };
  }

  await db.collection(PERFORMANCE_COLLECTION).doc(performanceId).set(performance);

  return { performance, detail: detailResult.detail, isMock: false };
}

export async function updatePerformanceStatus(
  performanceId: string,
  input: {
    nextStatus: PerformanceStatus;
    actorUserId: string;
    submittedAt?: string | null;
    approvedAt?: string | null;
  },
) {
  const db = getAdminFirestore();
  const timestamp = now();

  if (!db) {
    const target = MOCK_PERFORMANCES.find(
      (performance) => performance.performance_id === performanceId,
    );

    if (!target) {
      return null;
    }

    target.status = input.nextStatus;
    target.updated_at = timestamp;
    target.updated_by = input.actorUserId;
    target.submitted_at =
      input.submittedAt === undefined ? target.submitted_at : input.submittedAt;
    target.approved_at =
      input.approvedAt === undefined ? target.approved_at : input.approvedAt;

    return target;
  }

  const updatePayload: Record<string, string | null> = {
    status: input.nextStatus,
    updated_at: timestamp,
    updated_by: input.actorUserId,
  };

  if (input.submittedAt !== undefined) {
    updatePayload.submitted_at = input.submittedAt;
  }

  if (input.approvedAt !== undefined) {
    updatePayload.approved_at = input.approvedAt;
  }

  await db.collection(PERFORMANCE_COLLECTION).doc(performanceId).update(updatePayload);

  return getPerformanceById(performanceId);
}

export async function submitPerformance(input: {
  performanceId: string;
  actorUserId: string;
}) {
  const performance = await getPerformanceById(input.performanceId);

  if (!performance) {
    throw new Error("Performance not found");
  }

  if (performance.owner_user_id !== input.actorUserId) {
    throw new Error("You can only submit your own performance");
  }

  if (!canStudentSubmitTransition(performance.status)) {
    throw new Error("This performance cannot be submitted from its current status");
  }

  const nextStatus = getStudentSubmitNextStatus();
  const submittedAt = now();
  const comment =
    performance.status === "revision_requested"
      ? "Student resubmitted after revision request."
      : "Student submitted the performance for review.";

  const updatedPerformance = await updatePerformanceStatus(performance.performance_id, {
    nextStatus,
    actorUserId: input.actorUserId,
    submittedAt,
    approvedAt: null,
  });

  const { isMock } = await createApprovalLog({
    performance_id: performance.performance_id,
    actor_user_id: input.actorUserId,
    action: "submit",
    comment,
    from_status: performance.status,
    to_status: nextStatus,
  });

  return {
    performance:
      updatedPerformance ??
      ({
        ...performance,
        status: nextStatus,
        updated_at: submittedAt,
        updated_by: input.actorUserId,
        submitted_at: submittedAt,
        approved_at: null,
      } as PerformanceBase),
    isMock,
  };
}
