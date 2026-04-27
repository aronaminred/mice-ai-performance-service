import { redirect } from "next/navigation";

import { PageSection } from "@/components/layout/page-section";
import { requireUser } from "@/lib/auth/session";
import { listPerformancesForUser } from "@/lib/firestore/performances";
import { createReport } from "@/lib/firestore/reports";
import {
  REPORT_SECTION_LABELS,
  REPORT_TYPES,
  REPORT_TYPE_LABELS,
  SHARE_MODES,
  type CreateReportInput,
} from "@/types/report";

const DEFAULT_SECTION_ORDER: CreateReportInput["selectedSections"] = [
  { sectionType: "cover", enabled: true, order: 1, title: REPORT_SECTION_LABELS.cover },
  {
    sectionType: "basic_profile",
    enabled: true,
    order: 2,
    title: REPORT_SECTION_LABELS.basic_profile,
  },
  {
    sectionType: "performance_summary",
    enabled: true,
    order: 3,
    title: REPORT_SECTION_LABELS.performance_summary,
  },
  {
    sectionType: "performance_detail",
    enabled: true,
    order: 4,
    title: REPORT_SECTION_LABELS.performance_detail,
  },
  {
    sectionType: "star_section",
    enabled: true,
    order: 5,
    title: REPORT_SECTION_LABELS.star_section,
  },
  {
    sectionType: "hr_feedback",
    enabled: true,
    order: 6,
    title: REPORT_SECTION_LABELS.hr_feedback,
  },
  {
    sectionType: "attachment_list",
    enabled: false,
    order: 7,
    title: REPORT_SECTION_LABELS.attachment_list,
  },
  { sectionType: "footer", enabled: true, order: 8, title: REPORT_SECTION_LABELS.footer },
];

function splitLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter(Boolean);
}

export default async function NewReportPage() {
  const user = await requireUser();
  const { items: performances } = await listPerformancesForUser(user.uid);

  async function createReportAction(formData: FormData) {
    "use server";

    const title = String(formData.get("title") ?? "").trim();
    const reportType = String(formData.get("report_type") ?? "");
    const description = String(formData.get("description") ?? "").trim();
    const includeHrFeedback = formData.get("includeHrFeedback") === "on";
    const shareEnabled = formData.get("shareEnabled") === "on";
    const shareMode = String(formData.get("shareMode") ?? "private");
    const expiresAtRaw = String(formData.get("expiresAt") ?? "").trim();
    const maskingPolicyId = String(formData.get("maskingPolicyId") ?? "").trim();
    const publicScope = String(formData.get("publicScope") ?? "link_only");
    const targetUserId = String(formData.get("targetUserId") ?? user.uid).trim() || user.uid;

    if (!title) {
      return;
    }

    const selectedItems: CreateReportInput["selectedItems"] = performances.map((performance, index) => ({
      performanceId: performance.performance_id,
      title: performance.title,
      enabled: formData.get(`enabled_${performance.performance_id}`) === "on",
      includeStar: formData.get(`includeStar_${performance.performance_id}`) === "on",
      includeAttachments:
        formData.get(`includeAttachments_${performance.performance_id}`) === "on",
      includeMetadata: formData.get(`includeMetadata_${performance.performance_id}`) === "on",
      order: index + 100,
    }));

    const selectedSections: CreateReportInput["selectedSections"] = DEFAULT_SECTION_ORDER.map(
      (section) => ({
        ...section,
        enabled: formData.get(`section_${section.sectionType}`) === "on",
      }),
    );

    const created = await createReport({
      owner_user_id: user.uid,
      target_user_id: targetUserId,
      generated_by: user.uid,
      report_type: reportType as CreateReportInput["report_type"],
      title,
      description,
      includeHrFeedback,
      shareEnabled,
      shareMode: shareMode as CreateReportInput["shareMode"],
      expiresAt: expiresAtRaw ? new Date(expiresAtRaw).toISOString() : null,
      maskingPolicyId: maskingPolicyId || "msk_default_v1",
      publicScope: publicScope as CreateReportInput["publicScope"],
      templateVersion: "report_template_v1",
      selectedItems,
      selectedSections,
      hrFeedbackInput: {
        strengths: splitLines(String(formData.get("strengths") ?? "")),
        improvement_points: splitLines(String(formData.get("improvementPoints") ?? "")),
        recommended_career_paths: splitLines(String(formData.get("recommendedCareerPaths") ?? "")),
        overall_comment: String(formData.get("overallComment") ?? "").trim(),
      },
    });

    redirect(`/reports/${created.report.report_id}`);
  }

  return (
    <PageSection
      eyebrow="Report Builder"
      title="Create Snapshot Report"
      description="Create a fixed report snapshot from selected performances. The preview stays stable even if original performance data changes later."
    >
      <form action={createReportAction} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-6 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-[var(--foreground)]">Report title</span>
              <input
                name="title"
                required
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                placeholder="2026 Spring Performance Report"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-[var(--foreground)]">Report type</span>
              <select
                name="report_type"
                defaultValue="external_share"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              >
                {REPORT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {REPORT_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-[var(--foreground)]">Target student ID</span>
              <input
                name="targetUserId"
                defaultValue={user.uid}
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
            </label>
          </div>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[var(--foreground)]">Description</span>
            <textarea
              name="description"
              rows={3}
              className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              placeholder="Describe the purpose of this fixed snapshot report."
            />
          </label>

          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--foreground)]">Section selection</h2>
              <p className="text-sm text-[var(--muted)]">
                Enabled sections are frozen into the snapshot and rendered in preview/PDF.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {DEFAULT_SECTION_ORDER.map((section) => (
                <label
                  key={section.sectionType}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[#f8faf6] px-4 py-3 text-sm text-[var(--foreground)]"
                >
                  <input
                    type="checkbox"
                    name={`section_${section.sectionType}`}
                    defaultChecked={section.enabled}
                  />
                  <span>{section.title}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--foreground)]">Performance selection</h2>
              <p className="text-sm text-[var(--muted)]">
                Each performance is snapshot-copied with on/off, STAR, attachment, and metadata flags.
              </p>
            </div>

            <div className="space-y-4">
              {performances.map((performance) => (
                <article
                  key={performance.performance_id}
                  className="rounded-[1.5rem] border border-[var(--border)] bg-[#f8faf6] p-5"
                >
                  <div className="space-y-2">
                    <h3 className="font-medium text-[var(--foreground)]">{performance.title}</h3>
                    <p className="text-sm text-[var(--muted)]">{performance.summary || "No summary"}</p>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" name={`enabled_${performance.performance_id}`} defaultChecked />
                      <span>Include this performance</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" name={`includeMetadata_${performance.performance_id}`} defaultChecked />
                      <span>Include metadata</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" name={`includeStar_${performance.performance_id}`} defaultChecked />
                      <span>Include STAR</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" name={`includeAttachments_${performance.performance_id}`} />
                      <span>Include attachment list</span>
                    </label>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--foreground)]">HR feedback snapshot</h2>
              <p className="text-sm text-[var(--muted)]">
                Manual placeholder input for now. The snapshot shape is ready for future AI generation.
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm text-[var(--foreground)]">
              <input type="checkbox" name="includeHrFeedback" defaultChecked />
              <span>Include HR feedback section</span>
            </label>
            <textarea
              name="strengths"
              rows={4}
              className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              placeholder={"Strength 1\nStrength 2"}
            />
            <textarea
              name="improvementPoints"
              rows={4}
              className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              placeholder={"Improvement point 1\nImprovement point 2"}
            />
            <textarea
              name="recommendedCareerPaths"
              rows={4}
              className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              placeholder={"Career path 1\nCareer path 2"}
            />
            <textarea
              name="overallComment"
              rows={4}
              className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              placeholder="Overall HR evaluation comment."
            />
          </div>
        </section>

        <aside className="space-y-5 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Default share settings</h2>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="shareEnabled" />
              <span>Enable sharing by default</span>
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-[var(--foreground)]">Share mode</span>
              <select
                name="shareMode"
                defaultValue="private"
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
                name="publicScope"
                defaultValue="link_only"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              >
                <option value="private">private</option>
                <option value="organization_only">organization_only</option>
                <option value="link_only">link_only</option>
                <option value="public_summary_only">public_summary_only</option>
              </select>
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-[var(--foreground)]">Default expiry date</span>
              <input
                name="expiresAt"
                type="date"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-[var(--foreground)]">Masking policy ID</span>
              <input
                name="maskingPolicyId"
                defaultValue="msk_default_v1"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
          >
            Create report snapshot
          </button>
        </aside>
      </form>
    </PageSection>
  );
}
