import "server-only";

import { getAdminFirestore } from "@/lib/firebase/admin";
import {
  getEmptyDetailPayload,
  PERFORMANCE_DETAILS_COLLECTION,
  type PerformanceDetail,
  type PerformanceDetailPayloadByType,
  type PerformanceType,
} from "@/types/performance";

const MOCK_PERFORMANCE_DETAILS: Record<string, PerformanceDetail> = {
  "pfd-pfm-demo-paper": {
    detail_id: "pfd-pfm-demo-paper",
    performance_id: "pfm-demo-paper",
    performance_type: "paper",
    payload: {
      paper_title: "AI Planning Paper",
      journal_name: "Journal of Creative Business",
      publication_date: "2026-04-10",
      authors: ["student-demo"],
      author_role: "Lead author",
      doi: "",
      issn: "",
      country: "KR",
      index_type: "KCI",
      abstract: "Draft paper abstract.",
      keywords: ["AI", "planning"],
      volume: "",
      issue: "",
      pages: "",
      corresponding_author_flag: false,
      first_author_flag: true,
      related_project_text: "",
      evidence_file_required: true,
    },
    validation_version: "v1.0",
    created_at: "2026-04-20T03:10:00.000Z",
    updated_at: "2026-04-20T03:10:00.000Z",
  },
  "pfd-pfm-demo-project": {
    detail_id: "pfd-pfm-demo-project",
    performance_id: "pfm-demo-project",
    performance_type: "industry_project",
    payload: {
      project_name: "Industry Collaboration Content Project",
      start_date: "2026-03-02",
      end_date: "2026-04-10",
      related_course_id: "course-demo-01",
      related_partner_company_id: "company-demo-01",
      partner_company_name_snapshot: "ABC Creative Lab",
      project_background: "Industry-linked class project.",
      project_goal: "Build a practical portfolio result.",
      project_description: "Research, planning, and proposal production.",
      outcomes: "Final proposal and presentation deck.",
      participating_student_ids: ["student-demo"],
      participating_professor_ids: ["professor-demo"],
      role_in_project: "Planning lead",
      tech_stack_or_skill_tags: ["planning", "presentation"],
      evidence_file_required: true,
    },
    validation_version: "v1.0",
    created_at: "2026-04-22T09:00:00.000Z",
    updated_at: "2026-04-22T09:00:00.000Z",
  },
  "pfd-pfm-demo-report": {
    detail_id: "pfd-pfm-demo-report",
    performance_id: "pfm-demo-report",
    performance_type: "report",
    payload: {
      report_type: "capstone",
      title: "Capstone Outcome Report",
      published_date: "2026-04-18",
      submitted_to: "Department Office",
      summary: "Revision requested report draft.",
      keywords: ["capstone", "portfolio"],
      contribution_rate: "70%",
      related_project_text: "Internal capstone summary",
      visibility_scope_note: "Department only",
      evidence_file_required: true,
    },
    validation_version: "v1.0",
    created_at: "2026-04-18T02:00:00.000Z",
    updated_at: "2026-04-24T12:30:00.000Z",
  },
};

function now() {
  return new Date().toISOString();
}

function buildDetailId(performanceId: string) {
  return `pfd_${performanceId}`;
}

export async function getPerformanceDetail<T extends PerformanceType>(
  performanceId: string,
) {
  const db = getAdminFirestore();

  if (!db) {
    const mock = Object.values(MOCK_PERFORMANCE_DETAILS).find(
      (detail) => detail.performance_id === performanceId,
    );

    return (mock ?? null) as PerformanceDetail<T> | null;
  }

  const snapshot = await db
    .collection(PERFORMANCE_DETAILS_COLLECTION)
    .where("performance_id", "==", performanceId)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  return snapshot.docs[0].data() as PerformanceDetail<T>;
}

export async function upsertPerformanceDetail<T extends PerformanceType>(input: {
  performanceId: string;
  performanceType: T;
  payload: PerformanceDetailPayloadByType[T];
}) {
  const timestamp = now();
  const existing = await getPerformanceDetail(input.performanceId);
  const detail: PerformanceDetail<T> = {
    detail_id: existing?.detail_id ?? buildDetailId(input.performanceId),
    performance_id: input.performanceId,
    performance_type: input.performanceType,
    payload: input.payload,
    validation_version: "v1.0",
    created_at: existing?.created_at ?? timestamp,
    updated_at: timestamp,
  };

  const db = getAdminFirestore();

  if (!db) {
    MOCK_PERFORMANCE_DETAILS[detail.detail_id] = detail as PerformanceDetail;
    return { detail, isMock: true };
  }

  await db.collection(PERFORMANCE_DETAILS_COLLECTION).doc(detail.detail_id).set(detail);
  return { detail, isMock: false };
}

export function getDefaultDetailForType<T extends PerformanceType>(type: T) {
  return getEmptyDetailPayload(type) as PerformanceDetailPayloadByType[T];
}
