import Link from "next/link";

import { PageSection } from "@/components/layout/page-section";
import { requireUser } from "@/lib/auth/session";
import { listReportsForUser } from "@/lib/firestore/reports";
import { REPORT_TYPE_LABELS } from "@/types/report";

export default async function ReportsPage() {
  const user = await requireUser();
  const { items, isMock } = await listReportsForUser(user.uid);

  return (
    <PageSection
      eyebrow="Reports"
      title="Snapshot Reports"
      description="Reports are fixed snapshots of selected performance data. Preview rendering stays stable even if source performances change later."
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-3 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-medium text-[var(--foreground)]">Report snapshot list</p>
            <p className="text-sm text-[var(--muted)]">
              {isMock
                ? "Mock fallback is active. Snapshot storage switches to Firestore when Firebase Admin is configured."
                : "Firestore snapshot reports loaded."}
            </p>
          </div>
          <Link
            href="/reports/new"
            className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
          >
            Create report
          </Link>
        </div>

        <div className="grid gap-4">
          {items.length === 0 ? (
            <div className="rounded-[1.5rem] border border-dashed border-[var(--border)] bg-[var(--surface-strong)] p-8 text-sm leading-6 text-[var(--muted)]">
              No reports created yet. Generate the first snapshot from selected performances.
            </div>
          ) : (
            items.map((item) => (
              <Link
                key={item.report_id}
                href={`/reports/${item.report_id}`}
                className="block rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5 shadow-sm transition hover:border-[var(--accent)]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent)]">
                        {REPORT_TYPE_LABELS[item.report_type]}
                      </span>
                      <span className="rounded-full bg-[#eef1ea] px-3 py-1 text-[var(--muted)]">
                        {item.visibility}
                      </span>
                      <span className="rounded-full bg-[#eef1ea] px-3 py-1 text-[var(--muted)]">
                        {item.status}
                      </span>
                    </div>
                    <h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
                      {item.title}
                    </h2>
                    <p className="text-sm leading-6 text-[var(--muted)]">
                      {item.description || "No description"}
                    </p>
                  </div>
                  <div className="text-sm text-[var(--muted)] sm:text-right">
                    <p>Target: {item.target_user_id}</p>
                    <p>{new Date(item.generated_at).toLocaleDateString("ko-KR")}</p>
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
