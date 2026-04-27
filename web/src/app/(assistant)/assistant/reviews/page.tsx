import Link from "next/link";

import { PageSection } from "@/components/layout/page-section";
import { getPerformanceTypeLabel } from "@/lib/firestore/performances";
import { listReviewQueue } from "@/lib/firestore/reviews";

export default async function AssistantReviewsPage() {
  const { items, isMock } = await listReviewQueue();

  return (
    <PageSection
      eyebrow="Assistant Reviews"
      title="Review Queue"
      description="Assistants review only submitted performances. Revision requested items return to the student until they are resubmitted."
    >
      <div className="space-y-5">
        <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5 text-sm text-[var(--muted)]">
          {isMock
            ? "Mock queue is active. It will switch to Firestore once Firebase Admin is configured."
            : "Firestore review queue loaded."}
        </div>

        <div className="grid gap-4">
          {items.length === 0 ? (
            <div className="rounded-[1.75rem] border border-dashed border-[var(--border)] bg-[var(--surface-strong)] p-8 text-sm leading-6 text-[var(--muted)]">
              No performances are currently waiting for assistant review.
            </div>
          ) : (
            items.map((item) => (
              <Link
                key={item.performance_id}
                href={`/assistant/reviews/${item.performance_id}`}
                className="block rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5 shadow-sm transition hover:border-[var(--accent)]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent)]">
                        {getPerformanceTypeLabel(item.performance_type)}
                      </span>
                      <span className="rounded-full bg-[#eef1ea] px-3 py-1 text-[var(--muted)]">
                        {item.review_state_label}
                      </span>
                    </div>
                    <h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
                      {item.title}
                    </h2>
                    <p className="text-sm leading-6 text-[var(--muted)]">
                      {item.summary || "No summary"}
                    </p>
                  </div>
                  <div className="text-sm text-[var(--muted)] sm:text-right">
                    <p>{item.owner_user_id}</p>
                    <p>{item.semester}</p>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </PageSection>
  );
}
