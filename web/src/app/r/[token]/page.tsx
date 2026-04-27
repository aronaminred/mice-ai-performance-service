import { headers } from "next/headers";

import { ReportDocument } from "@/components/report/report-document";
import { ReportPrintButton } from "@/components/report/report-print-button";
import { getCurrentUser } from "@/lib/auth/session";
import { recordAccessLog } from "@/lib/firestore/access-logs";
import {
  getEffectiveShareStatus,
  getReportShareConfigByToken,
} from "@/lib/firestore/report-share-configs";
import { getReportBundle } from "@/lib/firestore/reports";
import { buildReportRenderContext } from "@/lib/report/render";
import { hashOptionalValue, summarizeUserAgent } from "@/lib/report/share-token";

type SharedReportPageProps = {
  params: Promise<{
    token: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function normalizeSearchValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function SharedState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-6 py-16">
      <div className="w-full rounded-[2rem] border border-[var(--border)] bg-white p-10 text-center shadow-sm">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">Shared Report</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--foreground)]">{title}</h1>
        <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{description}</p>
      </div>
    </main>
  );
}

export default async function SharedReportPage({ params, searchParams }: SharedReportPageProps) {
  const { token } = await params;
  const query = await searchParams;
  const downloadRequested = normalizeSearchValue(query.download) === "1";
  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const ip = forwardedFor ? forwardedFor.split(",")[0]?.trim() : null;
  const userAgent = summarizeUserAgent(requestHeaders.get("user-agent"));
  const referrer = requestHeaders.get("referer");
  const actor = await getCurrentUser();
  const { shareConfig, tokenHash } = await getReportShareConfigByToken(token);

  if (!shareConfig) {
    await recordAccessLog({
      reportId: null,
      shareConfigId: null,
      tokenHash,
      actionType: "denied",
      ipHash: hashOptionalValue(ip),
      userAgentSummary: userAgent,
      referrer,
      result: "denied",
    });

    return (
      <SharedState
        title="Invalid share link"
        description="The link is not recognized. Ask the owner to issue a new shared report link."
      />
    );
  }

  const effectiveStatus = getEffectiveShareStatus(shareConfig);

  if (effectiveStatus === "expired") {
    await recordAccessLog({
      reportId: shareConfig.report_id,
      shareConfigId: shareConfig.share_config_id,
      tokenHash,
      actionType: "expired",
      ipHash: hashOptionalValue(ip),
      userAgentSummary: userAgent,
      referrer,
      result: "denied",
    });

    return (
      <SharedState
        title="This link has expired"
        description="The shared report is no longer available because its expiration date has passed."
      />
    );
  }

  if (effectiveStatus === "revoked") {
    await recordAccessLog({
      reportId: shareConfig.report_id,
      shareConfigId: shareConfig.share_config_id,
      tokenHash,
      actionType: "revoked",
      ipHash: hashOptionalValue(ip),
      userAgentSummary: userAgent,
      referrer,
      result: "denied",
    });

    return (
      <SharedState
        title="This link was revoked"
        description="The owner revoked this shared report link. Request a new link if access is still needed."
      />
    );
  }

  if (
    effectiveStatus === "inactive" ||
    shareConfig.visibilityScope === "private" ||
    (shareConfig.visibilityScope === "organization_only" && !actor) ||
    (!downloadRequested && !shareConfig.allowPreview) ||
    (downloadRequested && !shareConfig.allowDownload)
  ) {
    await recordAccessLog({
      reportId: shareConfig.report_id,
      shareConfigId: shareConfig.share_config_id,
      tokenHash,
      actionType: "denied",
      ipHash: hashOptionalValue(ip),
      userAgentSummary: userAgent,
      referrer,
      result: "denied",
    });

    return (
      <SharedState
        title="Access denied"
        description="This shared report is not available under the current share policy."
      />
    );
  }

  const bundle = await getReportBundle(shareConfig.report_id);

  if (!bundle || !bundle.snapshot) {
    await recordAccessLog({
      reportId: shareConfig.report_id,
      shareConfigId: shareConfig.share_config_id,
      tokenHash,
      actionType: "denied",
      ipHash: hashOptionalValue(ip),
      userAgentSummary: userAgent,
      referrer,
      result: "denied",
    });

    return (
      <SharedState
        title="Snapshot unavailable"
        description="The shared report snapshot could not be loaded."
      />
    );
  }

  const context = buildReportRenderContext(bundle, actor, { audience: "shared" });

  if (!context) {
    await recordAccessLog({
      reportId: shareConfig.report_id,
      shareConfigId: shareConfig.share_config_id,
      tokenHash,
      actionType: "denied",
      ipHash: hashOptionalValue(ip),
      userAgentSummary: userAgent,
      referrer,
      result: "denied",
    });

    return (
      <SharedState
        title="Snapshot unavailable"
        description="The shared report snapshot could not be prepared for viewing."
      />
    );
  }

  await recordAccessLog({
    reportId: shareConfig.report_id,
    shareConfigId: shareConfig.share_config_id,
    tokenHash,
    actionType: downloadRequested ? "download" : "preview",
    ipHash: hashOptionalValue(ip),
    userAgentSummary: userAgent,
    referrer,
    result: "success",
  });

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5">
          <div className="space-y-1">
            <p className="font-medium text-[var(--foreground)]">Shared snapshot preview</p>
            <p className="text-sm text-[var(--muted)]">
              This page renders only the frozen snapshot with masking and share policy applied.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {shareConfig.allowDownload ? (
              downloadRequested ? (
                <ReportPrintButton autoPrint label="Print or Save as PDF" />
              ) : (
                <a
                  href={`/r/${token}?download=1`}
                  className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
                >
                  Download PDF
                </a>
              )
            ) : (
              <span className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--muted)]">
                Download disabled
              </span>
            )}
          </div>
        </div>

        <ReportDocument bundle={bundle} context={context} />
      </div>
    </main>
  );
}
