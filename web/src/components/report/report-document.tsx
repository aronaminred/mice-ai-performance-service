import { REPORT_TYPE_LABELS, SHARE_SCOPE_LABELS, type ReportBundle, type ReportRenderContext } from "@/types/report";
import { getVisiblePerformanceGroups, isSectionEnabled } from "@/lib/report/render";

type ReportDocumentProps = {
  bundle: ReportBundle;
  context: ReportRenderContext;
  showHeader?: boolean;
};

export function ReportDocument({ bundle, context, showHeader = true }: ReportDocumentProps) {
  const groupedPerformances = getVisiblePerformanceGroups(context);

  return (
    <article className="space-y-8 rounded-[2rem] border border-[var(--border)] bg-white p-8 shadow-sm print:shadow-none">
      {showHeader ? (
        <section className="space-y-4 border-b border-[var(--border)] pb-8">
          <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
            {context.audience === "shared" ? "Shared Report" : "Report Preview"}
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
            {context.report.title}
          </h2>
          <div className="grid gap-3 text-sm text-[var(--muted)] md:grid-cols-2">
            <p>Generated at: {context.generatedLabel}</p>
            <p>Target student: {context.maskedProfile.name}</p>
            <p>Type: {REPORT_TYPE_LABELS[context.report.report_type]}</p>
            <p>Visibility scope: {SHARE_SCOPE_LABELS[context.visibilityScope]}</p>
          </div>
        </section>
      ) : null}

      {isSectionEnabled(bundle, "cover", context) ? (
        <section className="space-y-4 border-b border-[var(--border)] pb-8">
          <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">Cover</p>
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
            {context.report.title}
          </h2>
          <div className="grid gap-3 text-sm text-[var(--muted)] md:grid-cols-2">
            <p>Generated at: {context.generatedLabel}</p>
            <p>Target student: {context.maskedProfile.name}</p>
            <p>Department: {context.snapshot.profileSnapshot.user.department || "N/A"}</p>
            <p>Track: {context.snapshot.profileSnapshot.user.track || "N/A"}</p>
          </div>
        </section>
      ) : null}

      {isSectionEnabled(bundle, "basic_profile", context) ? (
        <section className="space-y-4">
          <h3 className="text-xl font-semibold text-[var(--foreground)]">Basic Profile</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Name</p>
              <p className="mt-2 text-sm text-[var(--foreground)]">{context.maskedProfile.name}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Student No</p>
              <p className="mt-2 text-sm text-[var(--foreground)]">{context.maskedProfile.studentNo || "N/A"}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Department / Track</p>
              <p className="mt-2 text-sm text-[var(--foreground)]">
                {context.maskedProfile.department || "N/A"} / {context.maskedProfile.track || "N/A"}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Contact</p>
              <p className="mt-2 text-sm text-[var(--foreground)]">{context.maskedProfile.phone || "N/A"}</p>
              <p className="mt-1 text-sm text-[var(--foreground)]">{context.maskedProfile.email || "N/A"}</p>
            </div>
          </div>
        </section>
      ) : null}

      {isSectionEnabled(bundle, "performance_summary", context) ? (
        <section className="space-y-4">
          <h3 className="text-xl font-semibold text-[var(--foreground)]">Performance Summary</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Counts by type</p>
              <pre className="mt-2 whitespace-pre-wrap text-sm text-[var(--foreground)]">
                {JSON.stringify(context.snapshot.preview_summary.counts_by_type, null, 2)}
              </pre>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Representative keywords</p>
              <p className="mt-2 text-sm text-[var(--foreground)]">
                {context.snapshot.preview_summary.representative_keywords.join(", ") || "No keywords"}
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {isSectionEnabled(bundle, "performance_detail", context) ? (
        <section className="space-y-6">
          <h3 className="text-xl font-semibold text-[var(--foreground)]">Performance Detail</h3>
          {Object.entries(groupedPerformances).map(([type, items]) =>
            items && items.length > 0 ? (
              <div key={type} className="space-y-3">
                <h4 className="text-lg font-medium text-[var(--foreground)]">{type}</h4>
                {items.map((item) => (
                  <article
                    key={item.itemKey}
                    className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-5"
                  >
                    <p className="font-medium text-[var(--foreground)]">{item.performance.title}</p>
                    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                      {item.performance.summary || "No summary"}
                    </p>
                    {item.includeMetadata ? (
                      <pre className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 text-xs leading-6 text-[var(--foreground)]">
                        {JSON.stringify(item.detail?.payload ?? null, null, 2)}
                      </pre>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : null,
          )}
        </section>
      ) : null}

      {isSectionEnabled(bundle, "star_section", context) ? (
        <section className="space-y-4">
          <h3 className="text-xl font-semibold text-[var(--foreground)]">STAR Section</h3>
          {context.snapshot.selectedPerformanceSnapshots
            .filter((item) => item.enabled && item.includeStar && item.star)
            .map((item) => (
              <article
                key={`${item.itemKey}-star`}
                className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-5"
              >
                <p className="font-medium text-[var(--foreground)]">{item.performance.title}</p>
                <pre className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 text-xs leading-6 text-[var(--foreground)]">
                  {JSON.stringify(item.star, null, 2)}
                </pre>
              </article>
            ))}
        </section>
      ) : null}

      {isSectionEnabled(bundle, "hr_feedback", context) && context.snapshot.hrFeedbackSnapshot.enabled ? (
        <section className="space-y-4">
          <h3 className="text-xl font-semibold text-[var(--foreground)]">HR Feedback</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Strengths</p>
              <ul className="mt-2 space-y-2 text-sm text-[var(--foreground)]">
                {context.snapshot.hrFeedbackSnapshot.strengths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Improvement Points</p>
              <ul className="mt-2 space-y-2 text-sm text-[var(--foreground)]">
                {context.snapshot.hrFeedbackSnapshot.improvement_points.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Recommended Career Paths</p>
              <ul className="mt-2 space-y-2 text-sm text-[var(--foreground)]">
                {context.snapshot.hrFeedbackSnapshot.recommended_career_paths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Overall Comment</p>
              <p className="mt-2 text-sm leading-6 text-[var(--foreground)]">
                {context.snapshot.hrFeedbackSnapshot.overall_comment || "No comment"}
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {isSectionEnabled(bundle, "attachment_list", context) ? (
        <section className="space-y-4">
          <h3 className="text-xl font-semibold text-[var(--foreground)]">Attachment List</h3>
          <div className="space-y-3 text-sm text-[var(--muted)]">
            {context.snapshot.selectedPerformanceSnapshots
              .filter((item) => item.enabled && item.includeAttachments)
              .map((item) => (
                <div
                  key={`${item.itemKey}-attachments`}
                  className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4"
                >
                  {item.performance.title}:{" "}
                  {item.performance.attachment_ids.length > 0
                    ? item.performance.attachment_ids.join(", ")
                    : "No attachment references"}
                </div>
              ))}
          </div>
        </section>
      ) : null}

      {isSectionEnabled(bundle, "footer", context) ? (
        <section className="border-t border-[var(--border)] pt-6 text-sm text-[var(--muted)]">
          <p>Generated at: {context.generatedLabel}</p>
          <p>Document ID: {context.report.report_id}</p>
          <p>
            Share policy: {SHARE_SCOPE_LABELS[context.visibilityScope]} / Masking policy:{" "}
            {context.shareConfig?.maskingPolicyId ?? context.report.masking_policy_id}
          </p>
          <p>
            {context.audience === "shared"
              ? "Shared snapshot view with masking applied."
              : "Internal use watermark structure reserved for next step."}
          </p>
        </section>
      ) : null}
    </article>
  );
}
