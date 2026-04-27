import type { AppUser } from "@/types/auth";
import {
  REPORT_SECTION_LABELS,
  type ReportBundle,
  type ReportPerformanceSnapshot,
  type ReportRenderContext,
  type ShareScope,
} from "@/types/report";
import {
  isSectionVisibleForShare,
  maskProfileSnapshot,
  sanitizePerformanceSnapshotForShare,
} from "@/lib/report/masking";

function cloneSnapshot<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function resolveVisibilityScope(bundle: ReportBundle, audience: "internal" | "shared") {
  if (audience === "shared") {
    return bundle.shareConfig?.visibilityScope ?? bundle.report.default_visibility_scope;
  }

  return bundle.report.default_visibility_scope;
}

export function buildReportRenderContext(
  bundle: ReportBundle,
  actor: AppUser | null,
  options?: {
    audience?: "internal" | "shared";
  },
): ReportRenderContext | null {
  if (!bundle.snapshot) {
    return null;
  }

  const audience = options?.audience ?? "internal";
  const visibilityScope = resolveVisibilityScope(bundle, audience);
  const maskingPolicyId =
    bundle.shareConfig?.maskingPolicyId ?? bundle.report.masking_policy_id;
  const snapshot = cloneSnapshot(bundle.snapshot);

  if (audience === "shared") {
    snapshot.selectedPerformanceSnapshots = snapshot.selectedPerformanceSnapshots.map((item) =>
      sanitizePerformanceSnapshotForShare(item, maskingPolicyId, visibilityScope),
    );
  }

  const groupedPerformances = snapshot.selectedPerformanceSnapshots.reduce<
    ReportRenderContext["groupedPerformances"]
  >((acc, item) => {
    if (!item.enabled) {
      return acc;
    }
    const key = item.performance.performance_type;
    acc[key] = [...(acc[key] ?? []), item];
    return acc;
  }, {});

  return {
    report: bundle.report,
    snapshot,
    shareConfig: bundle.shareConfig,
    actor,
    audience,
    visibilityScope,
    allowDownload: bundle.shareConfig?.allowDownload ?? true,
    generatedLabel: new Date(bundle.report.generated_at).toLocaleString("ko-KR"),
    maskedProfile:
      audience === "shared"
        ? maskProfileSnapshot(snapshot.profileSnapshot, maskingPolicyId, visibilityScope)
        : {
            name: snapshot.profileSnapshot.user.name,
            studentNo: snapshot.profileSnapshot.student_no,
            department: snapshot.profileSnapshot.user.department ?? "",
            track: snapshot.profileSnapshot.user.track ?? "",
            email: snapshot.profileSnapshot.user.email ?? "",
            phone: snapshot.profileSnapshot.phone,
            advisorProfessorId: snapshot.profileSnapshot.advisor_professor_id,
            gradeLevel: snapshot.profileSnapshot.grade_level,
          },
    groupedPerformances,
  };
}

export function getVisiblePerformanceGroups(context: ReportRenderContext) {
  if (context.audience === "shared" && context.visibilityScope === "public_summary_only") {
    return {} as Partial<Record<string, ReportPerformanceSnapshot[]>>;
  }

  return context.groupedPerformances;
}

export function isSectionEnabled(
  bundle: ReportBundle,
  sectionType: keyof typeof REPORT_SECTION_LABELS,
  options?: {
    audience?: "internal" | "shared";
    visibilityScope?: ShareScope;
  },
) {
  const enabled =
    bundle.items.find((item) => item.sectionType === sectionType)?.enabled ??
    (sectionType === "cover" || sectionType === "footer");

  if (!enabled) {
    return false;
  }

  if (options?.audience === "shared") {
    return isSectionVisibleForShare(
      sectionType,
      options.visibilityScope ?? bundle.shareConfig?.visibilityScope ?? bundle.report.default_visibility_scope,
    );
  }

  return true;
}
