import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { PageSection } from "@/components/layout/page-section";
import { ReportDocument } from "@/components/report/report-document";
import { ReportPrintButton } from "@/components/report/report-print-button";
import { requireUser } from "@/lib/auth/session";
import { listAccessLogsForReport } from "@/lib/firestore/access-logs";
import {
  getEffectiveShareStatus,
  revokeReportShareConfig,
  upsertReportShareConfig,
} from "@/lib/firestore/report-share-configs";
import { getReportBundle } from "@/lib/firestore/reports";
import { buildReportRenderContext } from "@/lib/report/render";
import {
  REPORT_TYPE_LABELS,
  SHARE_MODES,
  SHARE_SCOPE_LABELS,
  SHARE_STATUS_LABELS,
  type ShareScope,
} from "@/types/report";

type ReportDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function normalizeSearchValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function toDateInput(value: string | null) {
  if (!value) {
    return "";
  }

  return value.slice(0, 10);
}

export default async function ReportDetailPage({ params, searchParams }: ReportDetailPageProps) {
  const actor = await requireUser();
  const actorId = actor.uid;
  const { id } = await params;
  const query = await searchParams;
  const bundle = await getReportBundle(id);

  if (!bundle || !bundle.snapshot) {
    notFound();
  }

  async function saveShareAction(formData: FormData) {
    "use server";

    const shareEnabled = formData.get("shareEnabled") === "on";
    const shareMode = String(formData.get("shareMode") ?? "link");
    const visibilityScope = String(formData.get("visibilityScope") ?? "link_only");
    const allowPreview = formData.get("allowPreview") === "on";
    const allowDownload = formData.get("allowDownload") === "on";
    const expiresAtRaw = String(formData.get("expiresAt") ?? "").trim();
    const maskingPolicyId = String(formData.get("maskingPolicyId") ?? "msk_default_v1").trim();

    const result = await upsertReportShareConfig(
      id,
      {
        shareEnabled,
        shareMode: shareMode as (typeof SHARE_MODES)[number],
        visibilityScope: visibilityScope as ShareScope,
        allowPreview,
        allowDownload,
        expiresAt: expiresAtRaw ? new Date(expiresAtRaw).toISOString() : null,
        maskingPolicyId: maskingPolicyId || "msk_default_v1",
        createdBy: actorId,
      },
      { rotateToken: shareEnabled },
    );

    if (result.rawToken) {
      redirect(`/reports/${id}?issued=${encodeURIComponent(result.rawToken)}`);
    }

    redirect(`/reports/${id}`);
  }

  async function revokeShareAction() {
    "use server";

    await revokeReportShareConfig(id);
    redirect(`/reports/${id}?status=revoked`);
  }

  const context = buildReportRenderContext(bundle, actor, { audience: "internal" });

  if (!context) {
    notFound();
  }

  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const proto = requestHeaders.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");
  const issuedToken = normalizeSearchValue(query.issued);
  const issuedUrl = issuedToken ? `${proto}://${host}/r/${issuedToken}` : null;
  const accessLogs = await listAccessLogsForReport(id);
  const shareStatus = getEffectiveShareStatus(bundle.shareConfig);

  return (
    <PageSection
      eyebrow="Report Preview"
      title={context.report.title}
      description="This page renders the fixed report snapshot. Use sharing controls to issue a public tokenized link."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5">
          <div className="space-y-1">
            <p className="font-medium text-[var(--foreground)]">
              {REPORT_TYPE_LABELS[context.report.report_type]}
            </p>
            <p className="text-sm text-[var(--muted)]">
              Snapshot version: {context.report.snapshot_version} / Template version:{" "}
              {context.report.template_version}
            </p>
          </div>
          <ReportPrintButton />
        </div>

        <section className="grid gap-6 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--foreground)]">Public share settings</h2>
              <p className="text-sm text-[var(--muted)]">
                This issues a tokenized public link against the saved snapshot, not live performance data.
              </p>
            </div>
            <form action={saveShareAction} className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex items-center gap-2 text-sm text-[var(--foreground)]">
                  <input
                    type="checkbox"
                    name="shareEnabled"
                    defaultChecked={bundle.shareConfig?.shareEnabled ?? false}
                  />
                  <span>Enable public link</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-[var(--foreground)]">
                  <input
                    type="checkbox"
                    name="allowPreview"
                    defaultChecked={bundle.shareConfig?.allowPreview ?? true}
                  />
                  <span>Allow preview</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-[var(--foreground)]">
                  <input
                    type="checkbox"
                    name="allowDownload"
                    defaultChecked={bundle.shareConfig?.allowDownload ?? false}
                  />
                  <span>Allow download</span>
                </label>
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-[var(--foreground)]">Share mode</span>
                  <select
                    name="shareMode"
                    defaultValue={bundle.shareConfig?.shareMode ?? "link"}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  >
                    {SHARE_MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-[var(--foreground)]">Visibility scope</span>
                  <select
                    name="visibilityScope"
                    defaultValue={bundle.shareConfig?.visibilityScope ?? context.report.default_visibility_scope}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  >
                    {Object.entries(SHARE_SCOPE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-[var(--foreground)]">Expiry date</span>
                  <input
                    name="expiresAt"
                    type="date"
                    defaultValue={toDateInput(bundle.shareConfig?.expiresAt ?? context.report.expires_at)}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-[var(--foreground)]">Masking policy ID</span>
                  <input
                    name="maskingPolicyId"
                    defaultValue={bundle.shareConfig?.maskingPolicyId ?? context.report.masking_policy_id}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
              >
                {bundle.shareConfig?.shareEnabled ? "Reissue link with current settings" : "Issue public link"}
              </button>
            </form>

            {bundle.shareConfig ? (
              <form action={revokeShareAction}>
                <button
                  type="submit"
                  className="inline-flex rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)]"
                >
                  Revoke current link
                </button>
              </form>
            ) : null}
          </div>

          <aside className="space-y-4 rounded-[1.5rem] border border-[var(--border)] bg-white p-5">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Current status</p>
              <p className="mt-2 text-sm font-medium text-[var(--foreground)]">
                {SHARE_STATUS_LABELS[shareStatus]}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Token hint</p>
              <p className="mt-2 text-sm text-[var(--foreground)]">
                {bundle.shareConfig?.tokenHint ?? "Not issued"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Issued link</p>
              {issuedUrl ? (
                <input
                  readOnly
                  value={issuedUrl}
                  className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[#f8faf6] px-4 py-3 text-sm outline-none"
                />
              ) : (
                <p className="mt-2 text-sm text-[var(--muted)]">
                  For security, the full link is shown only immediately after issue or reissue.
                </p>
              )}
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Last 5 access logs</p>
              <div className="mt-2 space-y-2 text-sm text-[var(--foreground)]">
                {accessLogs.slice(0, 5).map((log) => (
                  <div key={log.access_log_id} className="rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-3">
                    <p>
                      {log.actionType} / {log.result}
                    </p>
                    <p className="text-[var(--muted)]">{new Date(log.accessed_at).toLocaleString("ko-KR")}</p>
                  </div>
                ))}
                {accessLogs.length === 0 ? (
                  <p className="text-[var(--muted)]">No public access recorded yet.</p>
                ) : null}
              </div>
            </div>
          </aside>
        </section>

        <ReportDocument bundle={bundle} context={context} />
      </div>
    </PageSection>
  );
}
