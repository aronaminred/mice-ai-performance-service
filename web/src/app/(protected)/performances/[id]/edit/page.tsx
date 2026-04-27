import Link from "next/link";
import { notFound } from "next/navigation";

import { AccessDeniedView } from "@/components/layout/access-denied-view";
import { PageSection } from "@/components/layout/page-section";
import { PerformanceEditorForm } from "@/components/performance/performance-editor-form";
import { requireUser } from "@/lib/auth/session";
import { listActiveBaseData } from "@/lib/firestore/base-data";
import { getPerformanceBundleById, savePerformanceDraft } from "@/lib/firestore/performances";
import { getPerformanceFormDefaultValues } from "@/lib/performance/form";

type EditPerformancePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditPerformancePage({ params }: EditPerformancePageProps) {
  const user = await requireUser();
  const { id } = await params;
  const [bundle, baseData] = await Promise.all([
    getPerformanceBundleById(id, user.uid),
    listActiveBaseData(),
  ]);

  if (!bundle) {
    notFound();
  }

  async function saveDraftAction(input: Parameters<typeof savePerformanceDraft>[0]) {
    "use server";

    return savePerformanceDraft(input);
  }

  return (
    <PageSection
      eyebrow="Performance Edit"
      title="Edit Performance"
      description="Students can edit draft and revision_requested performances only."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {bundle.canEdit ? (
          <PerformanceEditorForm
            mode="edit"
            performanceId={bundle.performance.performance_id}
            ownerUserId={bundle.performance.owner_user_id}
            initialValues={getPerformanceFormDefaultValues(
              bundle.performance.performance_type,
              bundle.performance,
              bundle.detail,
            )}
            baseData={baseData}
            canEdit={bundle.canEdit}
            onSubmitAction={saveDraftAction}
          />
        ) : (
          <AccessDeniedView
            title="This performance is not editable."
            description="Students can edit only draft and revision_requested performances."
          />
        )}

        <aside className="space-y-4 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Editing rules</h2>
          <ul className="space-y-3 text-sm leading-6 text-[var(--muted)]">
            <li>Status: {bundle.performance.status}</li>
            <li>Editable now: {bundle.canEdit ? "Yes" : "No"}</li>
            <li>Submitted and approved records are locked for students.</li>
          </ul>
          <Link
            href={`/performances/${bundle.performance.performance_id}`}
            className="inline-flex rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)]"
          >
            Back to detail
          </Link>
        </aside>
      </div>
    </PageSection>
  );
}
