import type { PerformanceStar } from "@/types/performance";
import type { ReportPerformanceSnapshot, ReportProfileSnapshot, ShareScope } from "@/types/report";

function maskMiddle(value: string, prefix: number, suffix: number, fallback = "*") {
  if (!value) {
    return "";
  }

  if (value.length <= prefix + suffix) {
    return fallback.repeat(Math.max(value.length, 1));
  }

  return `${value.slice(0, prefix)}${"*".repeat(Math.max(value.length - prefix - suffix, 1))}${value.slice(-suffix)}`;
}

export function maskStudentNo(value: string) {
  return maskMiddle(value, 2, 2);
}

export function maskPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 8) {
    return value;
  }

  return `${digits.slice(0, 3)}-****-${digits.slice(-4)}`;
}

export function maskEmail(value: string) {
  if (!value.includes("@")) {
    return value;
  }

  const [local, domain] = value.split("@");
  return `${maskMiddle(local, 2, 0)}@${domain}`;
}

export function maskName(value: string) {
  if (value.length <= 1) {
    return value;
  }

  return `${value.slice(0, 1)}${"*".repeat(Math.max(value.length - 1, 1))}`;
}

export function maskAttachmentReference(value: string) {
  if (!value) {
    return "";
  }

  const normalized = value.replace(/\\/g, "/");
  const filename = normalized.split("/").pop() ?? normalized;
  return maskMiddle(filename, 2, 2);
}

function sanitizeObject(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((entry) => sanitizeObject(entry));
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).flatMap(([key, entry]) => {
      if (
        key === "internalMemo" ||
        key === "internal_memo" ||
        key === "reviewerComment" ||
        key === "reviewer_comment"
      ) {
        return [];
      }

      if (
        key === "studentNo" ||
        key === "student_no" ||
        key === "phone" ||
        key === "email" ||
        key === "birthDate" ||
        key === "birth_date" ||
        key === "address"
      ) {
        return [[key, "[masked]"]];
      }

      if (
        key === "attachmentIds" ||
        key === "attachment_ids" ||
        key === "attachmentPaths" ||
        key === "attachment_paths"
      ) {
        if (!Array.isArray(entry)) {
          return [[key, []]];
        }

        return [[key, entry.map((item) => maskAttachmentReference(String(item)))]];
      }

      return [[key, sanitizeObject(entry)]];
    }),
  );
}

export function maskProfileSnapshot(
  profile: ReportProfileSnapshot,
  policyId: string,
  scope: ShareScope,
) {
  const strictNameMasking = policyId.includes("strict") || scope === "public_summary_only";

  return {
    name: strictNameMasking ? maskName(profile.user.name) : profile.user.name,
    studentNo: maskStudentNo(profile.student_no),
    department: profile.user.department ?? "",
    track: profile.user.track ?? "",
    email: maskEmail(profile.user.email ?? ""),
    phone: maskPhone(profile.phone),
    advisorProfessorId: scope === "public_summary_only" ? "" : profile.advisor_professor_id,
    gradeLevel: profile.grade_level,
  };
}

export function sanitizePerformanceSnapshotForShare(
  snapshot: ReportPerformanceSnapshot,
  policyId: string,
  scope: ShareScope,
): ReportPerformanceSnapshot {
  const detailPayload = snapshot.detail?.payload ? sanitizeObject(snapshot.detail.payload) : null;
  const maskedAttachments = snapshot.performance.attachment_ids.map((item) =>
    maskAttachmentReference(item),
  );

  const sanitizedStar: PerformanceStar | null =
    scope === "public_summary_only"
      ? null
      : snapshot.star
        ? {
            ...snapshot.star,
            result: sanitizeObject(snapshot.star.result) as string,
            situation: sanitizeObject(snapshot.star.situation) as string,
            task: sanitizeObject(snapshot.star.task) as string,
            action: sanitizeObject(snapshot.star.action) as string,
            competency_tags: snapshot.star.competency_tags,
          }
        : null;

  return {
    ...snapshot,
    performance: {
      ...snapshot.performance,
      attachment_ids: maskedAttachments,
      summary:
        scope === "public_summary_only"
          ? snapshot.performance.summary
          : snapshot.performance.summary,
    },
    detail: snapshot.detail
      ? {
          ...snapshot.detail,
          payload: detailPayload as typeof snapshot.detail.payload,
        }
      : null,
    star: sanitizedStar,
    includeStar: scope === "public_summary_only" ? false : snapshot.includeStar,
    includeAttachments: scope === "public_summary_only" ? false : snapshot.includeAttachments,
    includeMetadata:
      scope === "public_summary_only"
        ? false
        : snapshot.includeMetadata || policyId.includes("metadata"),
  };
}

export function isSectionVisibleForShare(sectionType: string, scope: ShareScope) {
  if (scope === "link_only" || scope === "organization_only") {
    return true;
  }

  if (scope === "private") {
    return false;
  }

  return (
    sectionType === "cover" ||
    sectionType === "basic_profile" ||
    sectionType === "performance_summary" ||
    sectionType === "footer"
  );
}
