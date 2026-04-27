import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AccessDeniedView } from "@/components/layout/access-denied-view";
import { PageSection } from "@/components/layout/page-section";
import { requireUser } from "@/lib/auth/session";
import { getPerformanceTypeLabel } from "@/lib/firestore/performances";
import { getReviewDetail, reviewPerformance } from "@/lib/firestore/reviews";
import {
  ASSISTANT_REVIEW_ACTIONS,
  getAvailableAssistantReviewActions,
  PERFORMANCE_STATUS_LABELS,
  PERFORMANCE_WORKFLOW_ACTION_LABELS,
  type AssistantReviewAction,
} from "@/types/performance";

type AssistantReviewDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

const ACTION_BUTTON_STYLES: Record<AssistantReviewAction, string> = {
  approve: "bg-[var(--accent)] text-white",
  request_revision: "border border-[var(--border)] bg-white text-[var(--foreground)]",
  reject: "bg-[#fbe3de] text-[var(--danger)]",
};

export default async function AssistantReviewDetailPage({
  params,
}: AssistantReviewDetailPageProps) {
  const user = await requireUser();
  const { id } = await params;
  const review = await getReviewDetail(id, user.uid);

  if (!review) {
    return notFound();
  }

  const reviewDetail = review;
  const availableActions = getAvailableAssistantReviewActions(
    reviewDetail.performance.status,
  );

  async function reviewAction(formData: FormData) {
    "use server";

    const action = String(formData.get("action") ?? "") as AssistantReviewAction;
    const comment = String(formData.get("comment") ?? "");

    if (!ASSISTANT_REVIEW_ACTIONS.includes(action)) {
      return;
    }

    await reviewPerformance({
      performanceId: reviewDetail.performance.performance_id,
      actorUserId: user.uid,
      action,
      comment,
    });

    redirect(`/assistant/reviews/${reviewDetail.performance.performance_id}`);
  }

  return (
    <PageSection
      eyebrow="Assistant Review Detail"
      title="Review Detail"
      description="Only submitted performances are reviewable. Approve, request revision, and reject all create approval logs."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-6">
          <article className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent)]">
                {getPerformanceTypeLabel(reviewDetail.performance.performance_type)}
              </span>
              <span className="rounded-full bg-[#eef1ea] px-3 py-1 text-[var(--muted)]">
                {PERFORMANCE_STATUS_LABELS[reviewDetail.performance.status]}
              </span>
            </div>
            <h2 className="mt-4 text-2xl font-semibold text-[var(--foreground)]">
              {reviewDetail.performance.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              {reviewDetail.performance.summary || "No summary"}
            </p>

            <dl className="mt-5 grid gap-4 md:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Owner
                </dt>
                <dd className="mt-2 text-sm text-[var(--foreground)]">
                  {reviewDetail.performance.owner_user_id}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Semester
                </dt>
                <dd className="mt-2 text-sm text-[var(--foreground)]">
                  {reviewDetail.performance.semester} / {reviewDetail.performance.academic_year}
                </dd>
              </div>
            </dl>
          </article>

          <article className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Detail Payload</h2>
            <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#f0f4ee] p-4 text-xs leading-6 text-[var(--foreground)]">
              {JSON.stringify(reviewDetail.detail?.payload ?? null, null, 2)}
            </pre>
          </article>

          <article className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Approval Logs</h2>
            <div className="mt-4 space-y-3">
              {reviewDetail.logs.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No approval logs yet.</p>
              ) : (
                reviewDetail.logs.map((log) => (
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
          </article>
        </section>

        <aside className="space-y-4">
          {reviewDetail.canReview ? (
            <form
              action={reviewAction}
              className="space-y-4 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm"
            >
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-[var(--foreground)]">Review Actions</h2>
                <p className="text-sm leading-6 text-[var(--muted)]">
                  Only valid transitions from the current status are displayed.
                </p>
              </div>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-[var(--foreground)]">Comment</span>
                <textarea
                  name="comment"
                  rows={5}
                  className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  placeholder="Write a review comment."
                />
              </label>

              <div className="grid gap-3">
                {availableActions.map((action) => (
                  <button
                    key={action}
                    type="submit"
                    name="action"
                    value={action}
                    className={`rounded-full px-5 py-2.5 text-sm font-medium ${ACTION_BUTTON_STYLES[action]}`}
                  >
                    {PERFORMANCE_WORKFLOW_ACTION_LABELS[action]}
                  </button>
                ))}
              </div>
            </form>
          ) : (
            <AccessDeniedView
              title="This performance is not reviewable right now."
              description="Assistant review is available only while the performance is in submitted status."
            />
          )}

          <Link
            href="/assistant/reviews"
            className="inline-flex rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)]"
          >
            Back to queue
          </Link>
        </aside>
      </div>
    </PageSection>
  );
}
