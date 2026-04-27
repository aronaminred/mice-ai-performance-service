import Link from "next/link";

import { PageSection } from "@/components/layout/page-section";
import { requireUser } from "@/lib/auth/session";
import {
  getPerformanceTypeLabel,
  listPerformancesForUser,
} from "@/lib/firestore/performances";
import {
  canStudentSubmitTransition,
  isPerformanceStatusEditableByStudent,
  PERFORMANCE_STATUS_LABELS,
  type PerformanceStatus,
} from "@/types/performance";

function getStatusSummary(status: PerformanceStatus) {
  switch (status) {
    case "draft":
      return "Editable draft. Student can continue editing and submit it.";
    case "submitted":
      return "Submitted for assistant review. Student edits are locked.";
    case "revision_requested":
      return "Revision requested. Student can edit and resubmit.";
    case "approved":
      return "Approved and locked.";
    case "rejected":
      return "Rejected and locked.";
    case "archived":
      return "Archived reference record.";
  }
}

function getPrimaryLinkLabel(status: PerformanceStatus) {
  switch (status) {
    case "draft":
      return "Open draft";
    case "revision_requested":
      return "Revise and resubmit";
    case "submitted":
      return "View submission";
    case "approved":
      return "View approved record";
    case "rejected":
      return "View rejected record";
    case "archived":
      return "View archived record";
  }
}

export default async function PerformancesPage() {
  const user = await requireUser();
  const { items, isMock } = await listPerformancesForUser(user.uid);

  return (
    <PageSection
      eyebrow="Performances"
      title="Performance List"
      description="This list shows the current workflow status for each performance and whether the student can still edit or submit it."
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-3 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-medium text-[var(--foreground)]">Performance workflow overview</p>
            <p className="text-sm text-[var(--muted)]">
              {isMock
                ? "Mock fallback is active. Firestore data will replace this list when Firebase Admin is configured."
                : "Firestore performance list loaded."}
            </p>
          </div>
          <Link
            href="/performances/new"
            className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
          >
            New performance
          </Link>
        </div>

        <div className="grid gap-4">
          {items.length === 0 ? (
            <div className="rounded-[1.5rem] border border-dashed border-[var(--border)] bg-[var(--surface-strong)] p-8 text-sm leading-6 text-[var(--muted)]">
              No performances yet. Create a draft first, then move it to submitted when it is ready
              for assistant review.
            </div>
          ) : (
            items.map((item) => {
              const canEdit = isPerformanceStatusEditableByStudent(item.status);
              const canSubmit = canStudentSubmitTransition(item.status);

              return (
                <Link
                  key={item.performance_id}
                  href={`/performances/${item.performance_id}`}
                  className="block rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5 shadow-sm transition hover:border-[var(--accent)]"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2 text-xs font-semibold">
                        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent)]">
                          {getPerformanceTypeLabel(item.performance_type)}
                        </span>
                        <span className="rounded-full bg-[#eef1ea] px-3 py-1 text-[var(--muted)]">
                          {PERFORMANCE_STATUS_LABELS[item.status]}
                        </span>
                        <span className="rounded-full bg-[#eef1ea] px-3 py-1 text-[var(--muted)]">
                          {item.visibility}
                        </span>
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
                          {item.title}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                          {item.summary || "No summary"}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] px-4 py-3 text-sm leading-6 text-[var(--muted)]">
                        <p>{getStatusSummary(item.status)}</p>
                        <p>Edit allowed: {canEdit ? "Yes" : "No"}</p>
                        <p>Submit allowed: {canSubmit ? "Yes" : "No"}</p>
                      </div>
                    </div>
                    <div className="text-sm text-[var(--muted)] sm:max-w-[220px] sm:text-right">
                      <p>{item.semester}</p>
                      <p>Updated {new Date(item.updated_at).toLocaleDateString("ko-KR")}</p>
                      <p className="mt-3 font-medium text-[var(--foreground)]">
                        {getPrimaryLinkLabel(item.status)}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </PageSection>
  );
}
