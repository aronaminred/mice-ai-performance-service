export const PERFORMANCE_COLLECTION = "performances";
export const PERFORMANCE_DETAILS_COLLECTION = "performance_details";
export const PERFORMANCE_STAR_COLLECTION = "performance_star";

export const PERFORMANCE_TYPES = [
  "paper",
  "ip",
  "report",
  "conference",
  "award",
  "industry_project",
] as const;

export type PerformanceType = (typeof PERFORMANCE_TYPES)[number];

export const PERFORMANCE_TYPE_LABELS: Record<PerformanceType, string> = {
  paper: "Paper",
  ip: "Intellectual Property",
  report: "Report",
  conference: "Conference",
  award: "Award",
  industry_project: "Industry Project",
};

export const PERFORMANCE_STATUSES = [
  "draft",
  "submitted",
  "revision_requested",
  "approved",
  "rejected",
  "archived",
] as const;

export const PERFORMANCE_VISIBILITIES = ["private", "internal", "report_only"] as const;

export const PAPER_INDEX_TYPES = ["SCIE", "SCOPUS", "KCI", "ETC"] as const;
export const INTELLECTUAL_PROPERTY_TYPES = [
  "patent",
  "utility_model",
  "design",
  "trademark",
  "software",
  "standard",
  "etc",
] as const;
export const CONFERENCE_MODE_TYPES = ["online", "offline", "hybrid"] as const;
export const AWARD_RECIPIENT_TYPES = ["individual", "team"] as const;

export const STUDENT_EDITABLE_STATUSES = ["draft", "revision_requested"] as const;
export const STUDENT_SUBMITTABLE_STATUSES = ["draft", "revision_requested"] as const;
export const ASSISTANT_REVIEWABLE_STATUSES = ["submitted"] as const;
export const ASSISTANT_REVIEW_ACTIONS = [
  "approve",
  "request_revision",
  "reject",
] as const;

export type PerformanceStatus = (typeof PERFORMANCE_STATUSES)[number];
export type PerformanceVisibility = (typeof PERFORMANCE_VISIBILITIES)[number];
export type PaperIndexType = (typeof PAPER_INDEX_TYPES)[number];
export type IntellectualPropertyType = (typeof INTELLECTUAL_PROPERTY_TYPES)[number];
export type ConferenceModeType = (typeof CONFERENCE_MODE_TYPES)[number];
export type AwardRecipientType = (typeof AWARD_RECIPIENT_TYPES)[number];
export type AssistantReviewAction = (typeof ASSISTANT_REVIEW_ACTIONS)[number];
export type StudentWorkflowAction = "submit";
export type PerformanceWorkflowAction = StudentWorkflowAction | AssistantReviewAction;

export const PERFORMANCE_STATUS_LABELS: Record<PerformanceStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  revision_requested: "Revision requested",
  approved: "Approved",
  rejected: "Rejected",
  archived: "Archived",
};

export const PERFORMANCE_WORKFLOW_ACTION_LABELS: Record<PerformanceWorkflowAction, string> = {
  submit: "Submitted",
  approve: "Approved",
  request_revision: "Revision requested",
  reject: "Rejected",
};

export interface PerformanceBase {
  performance_id: string;
  owner_user_id: string;
  performance_type: PerformanceType;
  subtype: string | null;
  title: string;
  summary: string;
  status: PerformanceStatus;
  visibility: PerformanceVisibility;
  occurred_at: string | null;
  start_date: string | null;
  end_date: string | null;
  semester: string;
  academic_year: number;
  related_course_ids: string[];
  related_company_ids: string[];
  related_user_ids: string[];
  advisor_professor_ids: string[];
  tags: string[];
  attachment_ids: string[];
  latest_star_id: string | null;
  quality_score: number | null;
  completeness_score: number | null;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
  approved_at: string | null;
  schema_version: string;
  soft_deleted: boolean;
}

export interface PaperPerformanceDetailPayload {
  paper_title: string;
  journal_name: string;
  publication_date: string;
  authors: string[];
  author_role: string;
  doi: string;
  issn: string;
  country: string;
  index_type: PaperIndexType;
  abstract: string;
  keywords: string[];
  volume: string;
  issue: string;
  pages: string;
  corresponding_author_flag: boolean;
  first_author_flag: boolean;
  related_project_text: string;
  evidence_file_required: boolean;
}

export interface IpPerformanceDetailPayload {
  ip_type: IntellectualPropertyType;
  title: string;
  application_number: string;
  registration_number: string;
  application_date: string;
  registration_date: string;
  country: string;
  inventors: string[];
  assignees: string[];
  status_text: string;
  abstract: string;
  related_organization: string;
  evidence_file_required: boolean;
}

export interface ReportPerformanceDetailPayload {
  report_type: string;
  title: string;
  published_date: string;
  submitted_to: string;
  summary: string;
  keywords: string[];
  contribution_rate: string;
  related_project_text: string;
  visibility_scope_note: string;
  evidence_file_required: boolean;
}

export interface ConferencePerformanceDetailPayload {
  conference_name: string;
  presentation_title: string;
  presentation_date: string;
  host_country: string;
  venue: string;
  online_offline_type: ConferenceModeType;
  international_flag: boolean;
  presenter_names: string[];
  journal_publication_flag: boolean;
  abstract: string;
  keywords: string[];
  evidence_file_required: boolean;
}

export interface AwardPerformanceDetailPayload {
  award_name: string;
  award_date: string;
  awarding_organization: string;
  award_level: string;
  award_category: string;
  recipient_type: AwardRecipientType;
  recipient_names: string[];
  description: string;
  evidence_file_required: boolean;
}

export interface IndustryProjectPerformanceDetailPayload {
  project_name: string;
  start_date: string;
  end_date: string;
  related_course_id: string;
  related_partner_company_id: string;
  partner_company_name_snapshot: string;
  project_background: string;
  project_goal: string;
  project_description: string;
  outcomes: string;
  participating_student_ids: string[];
  participating_professor_ids: string[];
  role_in_project: string;
  tech_stack_or_skill_tags: string[];
  evidence_file_required: boolean;
}

export type PerformanceDetailPayloadByType = {
  paper: PaperPerformanceDetailPayload;
  ip: IpPerformanceDetailPayload;
  report: ReportPerformanceDetailPayload;
  conference: ConferencePerformanceDetailPayload;
  award: AwardPerformanceDetailPayload;
  industry_project: IndustryProjectPerformanceDetailPayload;
};

export interface PerformanceDetail<T extends PerformanceType = PerformanceType> {
  detail_id: string;
  performance_id: string;
  performance_type: T;
  payload: PerformanceDetailPayloadByType[T];
  validation_version: string;
  created_at: string;
  updated_at: string;
}

export interface PerformanceStar {
  star_id: string;
  performance_id: string;
  owner_user_id: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  competency_tags: string[];
  include_in_report_default: boolean;
  visibility: "private" | "report_allowed";
  version: number;
  created_at: string;
  updated_at: string;
}

export interface PerformanceListItem extends PerformanceBase {
  detail_preview?: string;
}

export interface PerformanceBundle<T extends PerformanceType = PerformanceType> {
  performance: PerformanceBase;
  detail: PerformanceDetail<T> | null;
  star: PerformanceStar | null;
  canEdit: boolean;
  isMock: boolean;
}

export interface SavePerformanceInput<T extends PerformanceType = PerformanceType> {
  performance_id?: string;
  owner_user_id: string;
  actor_user_id: string;
  performance_type: T;
  subtype?: string;
  title: string;
  summary: string;
  visibility: PerformanceVisibility;
  occurred_at?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  semester: string;
  academic_year: number;
  related_course_ids: string[];
  related_company_ids: string[];
  related_user_ids: string[];
  advisor_professor_ids: string[];
  tags: string[];
  attachment_ids: string[];
  detail_payload: PerformanceDetailPayloadByType[T];
}

export interface ApprovalLog {
  log_id: string;
  performance_id: string;
  actor_user_id: string;
  action: PerformanceWorkflowAction;
  comment: string;
  from_status: PerformanceStatus;
  to_status: PerformanceStatus;
  created_at: string;
}

export function isPerformanceType(value: string | undefined): value is PerformanceType {
  return !!value && PERFORMANCE_TYPES.includes(value as PerformanceType);
}

export function isPerformanceStatusEditableByStudent(status: PerformanceStatus) {
  return (STUDENT_EDITABLE_STATUSES as readonly string[]).includes(status);
}

export function canStudentSubmitTransition(status: PerformanceStatus) {
  return (STUDENT_SUBMITTABLE_STATUSES as readonly string[]).includes(status);
}

export function getStudentSubmitNextStatus(): PerformanceStatus {
  return "submitted";
}

export function isAssistantReviewableStatus(status: PerformanceStatus) {
  return (ASSISTANT_REVIEWABLE_STATUSES as readonly string[]).includes(status);
}

export function getAssistantReviewNextStatus(action: AssistantReviewAction): PerformanceStatus {
  switch (action) {
    case "approve":
      return "approved";
    case "request_revision":
      return "revision_requested";
    case "reject":
      return "rejected";
  }
}

export function canAssistantReviewTransition(
  fromStatus: PerformanceStatus,
  action: AssistantReviewAction,
) {
  if (fromStatus === "submitted") {
    return action === "approve" || action === "request_revision" || action === "reject";
  }

  return false;
}

export function getAvailableAssistantReviewActions(fromStatus: PerformanceStatus) {
  return ASSISTANT_REVIEW_ACTIONS.filter((action) =>
    canAssistantReviewTransition(fromStatus, action),
  );
}

export function getEmptyDetailPayload(type: PerformanceType): PerformanceDetailPayloadByType[PerformanceType] {
  switch (type) {
    case "paper":
      return {
        paper_title: "",
        journal_name: "",
        publication_date: "",
        authors: [],
        author_role: "",
        doi: "",
        issn: "",
        country: "",
        index_type: "ETC",
        abstract: "",
        keywords: [],
        volume: "",
        issue: "",
        pages: "",
        corresponding_author_flag: false,
        first_author_flag: false,
        related_project_text: "",
        evidence_file_required: true,
      };
    case "ip":
      return {
        ip_type: "patent",
        title: "",
        application_number: "",
        registration_number: "",
        application_date: "",
        registration_date: "",
        country: "",
        inventors: [],
        assignees: [],
        status_text: "",
        abstract: "",
        related_organization: "",
        evidence_file_required: true,
      };
    case "report":
      return {
        report_type: "",
        title: "",
        published_date: "",
        submitted_to: "",
        summary: "",
        keywords: [],
        contribution_rate: "",
        related_project_text: "",
        visibility_scope_note: "",
        evidence_file_required: true,
      };
    case "conference":
      return {
        conference_name: "",
        presentation_title: "",
        presentation_date: "",
        host_country: "",
        venue: "",
        online_offline_type: "offline",
        international_flag: false,
        presenter_names: [],
        journal_publication_flag: false,
        abstract: "",
        keywords: [],
        evidence_file_required: true,
      };
    case "award":
      return {
        award_name: "",
        award_date: "",
        awarding_organization: "",
        award_level: "",
        award_category: "",
        recipient_type: "individual",
        recipient_names: [],
        description: "",
        evidence_file_required: true,
      };
    case "industry_project":
      return {
        project_name: "",
        start_date: "",
        end_date: "",
        related_course_id: "",
        related_partner_company_id: "",
        partner_company_name_snapshot: "",
        project_background: "",
        project_goal: "",
        project_description: "",
        outcomes: "",
        participating_student_ids: [],
        participating_professor_ids: [],
        role_in_project: "",
        tech_stack_or_skill_tags: [],
        evidence_file_required: true,
      };
  }
}
