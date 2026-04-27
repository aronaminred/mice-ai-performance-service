import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { PageSection } from "@/components/layout/page-section";
import { requireUser } from "@/lib/auth/session";
import { listApprovalLogsForPerformance } from "@/lib/firestore/approval-logs";
import { getPerformanceDetailDisplayEntries } from "@/lib/performance/form";
import {
  getPerformanceBundleById,
  getPerformanceTypeLabel,
  submitPerformance,
} from "@/lib/firestore/performances";
import {
  canStudentSubmitTransition,
  PERFORMANCE_STATUS_LABELS,
  PERFORMANCE_WORKFLOW_ACTION_LABELS,
  type PerformanceStatus,
} from "@/types/performance";

type PerformanceDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function getStudentStatusMessage(status: PerformanceStatus) {
  switch (status) {
    case "draft":
      return "This draft is still editable. Submit it when the core information is ready for assistant review.";
    case "submitted":
      return "This performance is locked for student edits and is waiting for assistant review.";
    case "revision_requested":
      return "Revision was requested. The student can update the performance and submit it again.";
    case "approved":
      return "This performance was approved. Student edits are locked.";
    case "rejected":
      return "This performance was rejected. Student edits remain locked until a new draft is created.";
    case "archived":
      return "This performance is archived and no longer editable.";
  }
}

function getPrimaryActionLabel(status: PerformanceStatus) {
  return status === "revision_requested" ? "Resubmit for review" : "Submit for review";
}

export default async function PerformanceDetailPage({
  params,
}: PerformanceDetailPageProps) {
  const user = await requireUser();
  const { id } = await params;
  const bundle = await getPerformanceBundleById(id, user.uid);

  if (!bundle) {
    notFound();
  }

  const performanceDetail = bundle;
  const logs = await listApprovalLogsForPerformance(id);
  const isOwner = performanceDetail.performance.owner_user_id === user.uid;
  const canSubmit = isOwner && canStudentSubmitTransition(performanceDetail.performance.status);
  const detailEntries = getPerformanceDetailDisplayEntries(performanceDetail.detail);

  async function submitAction() {
    "use server";

    await submitPerformance({
      performanceId: performanceDetail.performance.performance_id,
      actorUserId: user.uid,
    });

    redirect(`/performances/${performanceDetail.performance.performance_id}`);
  }

  return (
    <PageSection
      eyebrow="Performance Detail"
      title={performanceDetail.performance.title}
      description="This page shows the current workflow status, student editability, submission action, and approval history for one performance."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="space-y-6">
          <article className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent)]">
                {getPerformanceTypeLabel(bundle.performance.performance_type)}
              </span>
              <span className="rounded-full bg-[#eef1ea] px-3 py-1 text-[var(--muted)]">
                {PERFORMANCE_STATUS_LABELS[performanceDetail.performance.status]}
              </span>
              <span className="rounded-full bg-[#eef1ea] px-3 py-1 text-[var(--muted)]">
                {performanceDetail.performance.visibility}
              </span>
            </div>

            <dl className="mt-5 grid gap-4 md:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Summary
                </dt>
                <dd className="mt-2 text-sm leading-6 text-[var(--foreground)]">
                  {performanceDetail.performance.summary || "No summary"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Semester
                </dt>
                <dd className="mt-2 text-sm leading-6 text-[var(--foreground)]">
                  {performanceDetail.performance.semester} / {performanceDetail.performance.academic_year}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Student edit access
                </dt>
                <dd className="mt-2 text-sm leading-6 text-[var(--foreground)]">
                  {performanceDetail.canEdit ? "Editable by student" : "Locked for student editing"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Last updated
                </dt>
                <dd className="mt-2 text-sm leading-6 text-[var(--foreground)]">
                  {new Date(performanceDetail.performance.updated_at).toLocaleString("ko-KR")}
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4 text-sm leading-6 text-[var(--muted)]">
              {getStudentStatusMessage(performanceDetail.performance.status)}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              {performanceDetail.canEdit ? (
                <Link
                  href={`/performances/${performanceDetail.performance.performance_id}/edit`}
                  className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
                >
                  Edit draft
                </Link>
              ) : null}
              <Link
                href={`/performances/${performanceDetail.performance.performance_id}/star`}
                className="inline-flex rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)]"
              >
                Open STAR form
              </Link>

              {canSubmit ? (
                <form action={submitAction}>
                  <button
                    type="submit"
                    className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
                  >
                    {getPrimaryActionLabel(performanceDetail.performance.status)}
                  </button>
                </form>
              ) : null}
            </div>
          </article>

          <article className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Detail payload</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              This is the current `performance_details.payload` snapshot for the selected performance.
            </p>
            {detailEntries.length > 0 ? (
              <dl className="mt-4 grid gap-4 md:grid-cols-2">
                {detailEntries.map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                      {label}
                    </dt>
                    <dd className="mt-2 text-sm leading-6 text-[var(--foreground)]">
                      {value || "Not provided"}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#f0f4ee] p-4 text-xs leading-6 text-[var(--foreground)]">
              {JSON.stringify(performanceDetail.detail?.payload ?? null, null, 2)}
            </pre>
          </article>

          <article className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Latest STAR</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              STAR stays as structured user input and is stored separately in `performance_star`.
            </p>
            <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#f0f4ee] p-4 text-xs leading-6 text-[var(--foreground)]">
              {JSON.stringify(performanceDetail.star, null, 2)}
            </pre>
          </article>
        </section>

        <aside className="space-y-4">
          <div className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Current status</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--muted)]">
              <li>Status: {PERFORMANCE_STATUS_LABELS[performanceDetail.performance.status]}</li>
              <li>Editable by student: {performanceDetail.canEdit ? "Yes" : "No"}</li>
              <li>Submittable now: {canSubmit ? "Yes" : "No"}</li>
              <li>Source: {performanceDetail.isMock ? "Mock fallback" : "Firestore"}</li>
            </ul>
          </div>

          <div className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Approval history</h2>
            <div className="mt-4 space-y-3">
              {logs.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No workflow logs yet.</p>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.log_id}
                    className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4"
                  >
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {PERFORMANCE_WORKFLOW_ACTION_LABELS[log.action]}: {PERFORMANCE_STATUS_LABELS[log.from_status]} to{" "}
                      {PERFORMANCE_STATUS_LABELS[log.to_status]}
                    </p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {log.comment || "No comment"}
                    </p>
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      {log.actor_user_id} at {new Date(log.created_at).toLocaleString("ko-KR")}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </PageSection>
  );
}
