import type { AppUser, UserDocument } from "@/types/auth";
import type {
  PerformanceBase,
  PerformanceDetail,
  PerformanceStar,
  PerformanceType,
} from "@/types/performance";

export const REPORTS_COLLECTION = "reports";
export const REPORT_ITEMS_COLLECTION = "report_items";
export const REPORT_SHARE_CONFIGS_COLLECTION = "report_share_configs";
export const REPORT_SNAPSHOTS_COLLECTION = "report_snapshots";
export const ACCESS_LOGS_COLLECTION = "access_logs";

export const REPORT_TYPES = [
  "personal_portfolio",
  "counseling_summary",
  "external_share",
  "faculty_summary",
] as const;

export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  personal_portfolio: "Personal Portfolio",
  counseling_summary: "Counseling Summary",
  external_share: "External Share",
  faculty_summary: "Faculty Summary",
};

export const SHARE_MODES = ["private", "internal", "link", "named_users"] as const;
export const SHARE_SCOPE_OPTIONS = [
  "private",
  "organization_only",
  "link_only",
  "public_summary_only",
] as const;
export const SHARE_STATUS_OPTIONS = ["inactive", "active", "expired", "revoked"] as const;
export const ACCESS_LOG_ACTION_TYPES = [
  "preview",
  "download",
  "denied",
  "expired",
  "revoked",
] as const;
export const ACCESS_LOG_RESULTS = ["success", "denied"] as const;

export const REPORT_SECTION_TYPES = [
  "cover",
  "basic_profile",
  "performance_summary",
  "performance_detail",
  "star_section",
  "hr_feedback",
  "attachment_list",
  "footer",
] as const;

export type ReportType = (typeof REPORT_TYPES)[number];
export type ShareMode = (typeof SHARE_MODES)[number];
export type ShareScope = (typeof SHARE_SCOPE_OPTIONS)[number];
export type ReportSectionType = (typeof REPORT_SECTION_TYPES)[number];
export type ShareStatus = (typeof SHARE_STATUS_OPTIONS)[number];
export type AccessLogActionType = (typeof ACCESS_LOG_ACTION_TYPES)[number];
export type AccessLogResult = (typeof ACCESS_LOG_RESULTS)[number];

export interface ReportMeta {
  report_id: string;
  owner_user_id: string;
  target_user_id: string;
  generated_by: string;
  report_type: ReportType;
  title: string;
  description: string;
  pdf_url: string | null;
  version: number;
  status: "draft" | "ready";
  includeHrFeedback: boolean;
  generated_at: string;
  last_refreshed_at: string;
  expires_at: string | null;
  visibility: "private" | "shared";
  snapshot_version: string;
  template_version: string;
  masking_policy_id: string;
  default_visibility_scope: ShareScope;
}

export interface ReportItem {
  report_item_id: string;
  report_id: string;
  itemKey: string;
  enabled: boolean;
  order: number;
  sectionType: ReportSectionType | "performance_item";
  sourcePerformanceId: string | null;
  title: string;
  includeStar: boolean;
  includeAttachments: boolean;
  includeMetadata: boolean;
}

export interface ReportShareConfig {
  share_config_id: string;
  report_id: string;
  shareEnabled: boolean;
  shareMode: ShareMode;
  visibilityScope: ShareScope;
  allowPreview: boolean;
  allowDownload: boolean;
  expiresAt: string | null;
  tokenHash: string | null;
  tokenHint: string | null;
  lastIssuedAt: string | null;
  revokedAt: string | null;
  maskingPolicyId: string;
  shareStatus: ShareStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface AccessLog {
  access_log_id: string;
  report_id: string | null;
  share_config_id: string | null;
  tokenHash: string | null;
  accessed_at: string;
  actionType: AccessLogActionType;
  ipHash: string | null;
  userAgentSummary: string;
  referrer: string | null;
  result: AccessLogResult;
}

export interface ReportProfileSnapshot {
  user: Pick<UserDocument, "user_id" | "name" | "email" | "department" | "track">;
  student_no: string;
  grade_level: string;
  advisor_professor_id: string;
  phone: string;
}

export interface ReportPerformanceSnapshot {
  performance: PerformanceBase;
  detail: PerformanceDetail | null;
  star: PerformanceStar | null;
  enabled: boolean;
  includeStar: boolean;
  includeAttachments: boolean;
  includeMetadata: boolean;
  itemKey: string;
  order: number;
}

export interface HrFeedbackSnapshot {
  enabled: boolean;
  strengths: string[];
  improvement_points: string[];
  recommended_career_paths: string[];
  overall_comment: string;
}

export interface ReportMetadataSnapshot {
  report_id: string;
  generated_at: string;
  generated_by: string;
  template_version: string;
  masking_policy_id: string;
  default_visibility_scope: ShareScope;
  default_expires_at: string | null;
}

export interface ReportSnapshot {
  report_id: string;
  profileSnapshot: ReportProfileSnapshot;
  selectedPerformanceSnapshots: ReportPerformanceSnapshot[];
  reportItemsSnapshot: ReportItem[];
  hrFeedbackSnapshot: HrFeedbackSnapshot;
  metadataSnapshot: ReportMetadataSnapshot;
  preview_summary: {
    counts_by_type: Partial<Record<PerformanceType, number>>;
    representative_keywords: string[];
  };
  created_at: string;
  updated_at: string;
}

export interface ReportBundle {
  report: ReportMeta;
  items: ReportItem[];
  shareConfig: ReportShareConfig | null;
  snapshot: ReportSnapshot | null;
  isMock: boolean;
}

export interface CreateReportInput {
  owner_user_id: string;
  target_user_id: string;
  generated_by: string;
  report_type: ReportType;
  title: string;
  description?: string;
  includeHrFeedback: boolean;
  expiresAt: string | null;
  shareEnabled: boolean;
  shareMode: ShareMode;
  maskingPolicyId: string;
  publicScope: ShareScope;
  templateVersion: string;
  selectedItems: Array<{
    performanceId: string;
    title: string;
    enabled: boolean;
    includeStar: boolean;
    includeAttachments: boolean;
    includeMetadata: boolean;
    order: number;
  }>;
  selectedSections: Array<{
    sectionType: ReportSectionType;
    enabled: boolean;
    order: number;
    title: string;
  }>;
  hrFeedbackInput: {
    strengths: string[];
    improvement_points: string[];
    recommended_career_paths: string[];
    overall_comment: string;
  };
}

export interface UserProfileDocument {
  profile_id: string;
  user_id: string;
  student_no?: string;
  faculty_no?: string;
  grade_level?: string;
  advisor_professor_id?: string;
  interests?: string[];
  skills?: string[];
  privacy_settings?: Record<string, boolean>;
}

export interface ReportRenderContext {
  report: ReportMeta;
  snapshot: ReportSnapshot;
  shareConfig: ReportShareConfig | null;
  actor: AppUser | null;
  audience: "internal" | "shared";
  visibilityScope: ShareScope;
  allowDownload: boolean;
  generatedLabel: string;
  maskedProfile: {
    name: string;
    studentNo: string;
    department: string;
    track: string;
    email: string;
    phone: string;
    advisorProfessorId: string;
    gradeLevel: string;
  };
  groupedPerformances: Partial<Record<PerformanceType, ReportPerformanceSnapshot[]>>;
}

export const SHARE_SCOPE_LABELS: Record<ShareScope, string> = {
  private: "Private",
  organization_only: "Organization only",
  link_only: "Link only",
  public_summary_only: "Public summary only",
};

export const SHARE_STATUS_LABELS: Record<ShareStatus, string> = {
  inactive: "Inactive",
  active: "Active",
  expired: "Expired",
  revoked: "Revoked",
};

export const REPORT_SECTION_LABELS: Record<ReportSectionType, string> = {
  cover: "Cover",
  basic_profile: "Basic Profile",
  performance_summary: "Performance Summary",
  performance_detail: "Performance Detail",
  star_section: "STAR Section",
  hr_feedback: "HR Feedback",
  attachment_list: "Attachment List",
  footer: "Footer",
};
