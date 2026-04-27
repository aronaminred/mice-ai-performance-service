import { PageSection } from "@/components/layout/page-section";
import { PerformanceEditorForm } from "@/components/performance/performance-editor-form";
import { requireUser } from "@/lib/auth/session";
import { listActiveBaseData } from "@/lib/firestore/base-data";
import { savePerformanceDraft } from "@/lib/firestore/performances";
import { getPerformanceFormDefaultValues } from "@/lib/performance/form";

export default async function NewPerformancePage() {
  const user = await requireUser();
  const baseData = await listActiveBaseData();

  async function saveDraftAction(input: Parameters<typeof savePerformanceDraft>[0]) {
    "use server";

    return savePerformanceDraft(input);
  }

  return (
    <PageSection
      eyebrow="Performance Draft"
      title="New Performance"
      description="Create a draft with common metadata and a type-specific detail form. Drafts remain editable until submission."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <PerformanceEditorForm
          mode="create"
          ownerUserId={user.uid}
          initialValues={getPerformanceFormDefaultValues("paper")}
          baseData={baseData}
          canEdit={true}
          onSubmitAction={saveDraftAction}
        />

        <aside className="space-y-4 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Draft policy</h2>
          <ul className="space-y-3 text-sm leading-6 text-[var(--muted)]">
            <li>All new records are created in `draft` status.</li>
            <li>Common metadata is saved in `performances`.</li>
            <li>Detailed typed payload is saved in `performance_details`.</li>
            <li>Attachment upload is still a placeholder in this step.</li>
            <li>Base data source: {baseData.isMock ? "Mock fallback" : "Firestore"}.</li>
          </ul>
        </aside>
      </div>
    </PageSection>
  );
}
