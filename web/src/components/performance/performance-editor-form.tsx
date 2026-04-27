"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import {
  buildPerformanceSaveInput,
  performanceFormSchema,
  type PerformanceFormValues,
} from "@/lib/performance/form";
import type { BaseDataSnapshot } from "@/types/base-data";
import {
  AWARD_RECIPIENT_TYPES,
  CONFERENCE_MODE_TYPES,
  INTELLECTUAL_PROPERTY_TYPES,
  PAPER_INDEX_TYPES,
  PERFORMANCE_TYPE_LABELS,
  PERFORMANCE_TYPES,
  PERFORMANCE_VISIBILITIES,
} from "@/types/performance";

type PerformanceEditorFormProps = {
  mode: "create" | "edit";
  performanceId?: string;
  ownerUserId: string;
  initialValues: PerformanceFormValues;
  baseData: BaseDataSnapshot;
  canEdit: boolean;
  onSubmitAction: (input: ReturnType<typeof buildPerformanceSaveInput>) => Promise<{
    performance: {
      performance_id: string;
    };
    isMock: boolean;
  }>;
};

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-sm text-[var(--danger)]">{message}</p> : null;
}

function InputGroup({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-[var(--foreground)]">{label}</span>
      {children}
      {hint ? <span className="block text-xs text-[var(--muted)]">{hint}</span> : null}
    </label>
  );
}

const inputClass =
  "w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none disabled:bg-[#f3f5f0]";

export function PerformanceEditorForm({
  mode,
  performanceId,
  ownerUserId,
  initialValues,
  baseData,
  canEdit,
  onSubmitAction,
}: PerformanceEditorFormProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<PerformanceFormValues>({
    resolver: zodResolver(performanceFormSchema) as never,
    defaultValues: initialValues,
  });

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const performanceType = useWatch({ control, name: "performance_type" });
  const selectedPartnerCompanyId = useWatch({
    control,
    name: "related_partner_company_id",
  });
  const selectedPartnerCompany =
    baseData.partnerCompanies.find(
      (company) => company.company_id === selectedPartnerCompanyId,
    ) ?? null;

  const submit = handleSubmit((values) => {
    setFeedback(null);

    startTransition(async () => {
      const result = await onSubmitAction(
        buildPerformanceSaveInput(
          values as PerformanceFormValues,
          ownerUserId,
          ownerUserId,
          baseData,
          performanceId,
        ),
      );

      setFeedback(
        result.isMock
          ? "Saved to mock data. Firestore will be used automatically when Firebase Admin is configured."
          : "Draft saved successfully.",
      );

      router.push(`/performances/${result.performance.performance_id}`);
      router.refresh();
    });
  });

  return (
    <form
      onSubmit={submit}
      className="space-y-6 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm"
    >
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          {mode === "create" ? "Create performance draft" : "Edit performance draft"}
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Common metadata is stored in `performances`. Type-specific data is stored in
          `performance_details`.
        </p>
      </div>

      <section className="grid gap-5 md:grid-cols-2">
        <InputGroup label="Performance type">
          <select {...register("performance_type")} disabled={mode === "edit" || !canEdit} className={inputClass}>
            {PERFORMANCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {PERFORMANCE_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </InputGroup>
        <InputGroup label="Visibility">
          <select {...register("visibility")} disabled={!canEdit} className={inputClass}>
            {PERFORMANCE_VISIBILITIES.map((visibility) => (
              <option key={visibility} value={visibility}>
                {visibility}
              </option>
            ))}
          </select>
        </InputGroup>
        <InputGroup label="Common title">
          <input {...register("title")} disabled={!canEdit} className={inputClass} />
          <FieldError message={errors.title?.message} />
        </InputGroup>
        <InputGroup label="Subtype">
          <input {...register("subtype")} disabled={!canEdit} className={inputClass} />
        </InputGroup>
        <InputGroup label="Semester">
          <input {...register("semester")} disabled={!canEdit} className={inputClass} />
          <FieldError message={errors.semester?.message} />
        </InputGroup>
        <InputGroup label="Academic year">
          <input type="number" {...register("academic_year", { valueAsNumber: true })} disabled={!canEdit} className={inputClass} />
          <FieldError message={errors.academic_year?.message?.toString()} />
        </InputGroup>
        <InputGroup label="Occurred date">
          <input type="date" {...register("occurred_at")} disabled={!canEdit} className={inputClass} />
        </InputGroup>
        <InputGroup label="Summary">
          <input {...register("summary")} disabled={!canEdit} className={inputClass} />
        </InputGroup>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <InputGroup label="Related course">
          <select {...register("related_course_ids.0")} disabled={!canEdit} className={inputClass}>
            <option value="">No course selected</option>
            {baseData.courses.map((course) => (
              <option key={course.course_id} value={course.course_id}>
                {course.course_name} ({course.course_code})
              </option>
            ))}
          </select>
        </InputGroup>
        <InputGroup label="Related partner company">
          <select {...register("related_company_ids.0")} disabled={!canEdit} className={inputClass}>
            <option value="">No company selected</option>
            {baseData.partnerCompanies.map((company) => (
              <option key={company.company_id} value={company.company_id}>
                {company.company_name}
              </option>
            ))}
          </select>
        </InputGroup>
        <InputGroup label="Related professor IDs" hint="Comma-separated IDs">
          <input {...register("advisor_professor_ids_text")} disabled={!canEdit} className={inputClass} />
        </InputGroup>
        <InputGroup label="Related student/member IDs" hint="Comma-separated IDs">
          <input {...register("related_user_ids_text")} disabled={!canEdit} className={inputClass} />
        </InputGroup>
        <InputGroup label="Attachment IDs" hint="Placeholder only. File upload is not implemented yet.">
          <input {...register("attachment_ids_text")} disabled={!canEdit} className={inputClass} />
        </InputGroup>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-medium text-[var(--foreground)]">Taxonomy tags</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {baseData.taxonomyCodes.map((taxonomyCode) => (
            <label
              key={taxonomyCode.taxonomy_code_id}
              className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--foreground)]"
            >
              <input type="checkbox" value={taxonomyCode.code} {...register("tags")} disabled={!canEdit} className="mt-1" />
              <span>
                {taxonomyCode.label}
                <span className="block text-xs text-[var(--muted)]">
                  {taxonomyCode.category} / {taxonomyCode.code}
                </span>
              </span>
            </label>
          ))}
        </div>
      </section>

      {performanceType === "paper" ? (
        <section className="grid gap-5 md:grid-cols-2">
          <InputGroup label="Paper title">
            <input {...register("paper_title")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.paper_title?.message} />
          </InputGroup>
          <InputGroup label="Journal name">
            <input {...register("journal_name")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.journal_name?.message} />
          </InputGroup>
          <InputGroup label="Publication date">
            <input type="date" {...register("publication_date")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.publication_date?.message} />
          </InputGroup>
          <InputGroup label="Authors" hint="Comma-separated names">
            <input {...register("authors_text")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.authors_text?.message} />
          </InputGroup>
          <InputGroup label="Author role">
            <input {...register("author_role")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Index type">
            <select {...register("index_type")} disabled={!canEdit} className={inputClass}>
              {PAPER_INDEX_TYPES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </InputGroup>
          <InputGroup label="DOI">
            <input {...register("doi")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="ISSN">
            <input {...register("issn")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Country">
            <input {...register("country")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Keywords" hint="Comma-separated">
            <input {...register("keywords_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Volume">
            <input {...register("volume")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Issue">
            <input {...register("issue")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Pages">
            <input {...register("pages")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Related project text">
            <input {...register("related_project_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Abstract">
            <textarea {...register("abstract")} disabled={!canEdit} rows={5} className={inputClass} />
          </InputGroup>
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[#f8faf6] px-4 py-3 text-sm text-[var(--foreground)]">
            <label className="flex items-center gap-2"><input type="checkbox" {...register("corresponding_author_flag")} disabled={!canEdit} /> Corresponding author</label>
            <label className="flex items-center gap-2"><input type="checkbox" {...register("first_author_flag")} disabled={!canEdit} /> First author</label>
            <label className="flex items-center gap-2"><input type="checkbox" {...register("evidence_file_required")} disabled={!canEdit} /> Evidence file required</label>
          </div>
        </section>
      ) : null}

      {performanceType === "ip" ? (
        <section className="grid gap-5 md:grid-cols-2">
          <InputGroup label="IP type">
            <select {...register("ip_type")} disabled={!canEdit} className={inputClass}>
              {INTELLECTUAL_PROPERTY_TYPES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </InputGroup>
          <InputGroup label="Title">
            <input {...register("ip_title")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.ip_title?.message} />
          </InputGroup>
          <InputGroup label="Application number">
            <input {...register("application_number")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Registration number">
            <input {...register("registration_number")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Application date">
            <input type="date" {...register("application_date")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Registration date">
            <input type="date" {...register("registration_date")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Country">
            <input {...register("ip_country")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Inventors" hint="Comma-separated">
            <input {...register("inventors_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Assignees" hint="Comma-separated">
            <input {...register("assignees_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Status text">
            <input {...register("status_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Related organization">
            <input {...register("related_organization")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Abstract">
            <textarea {...register("ip_abstract")} disabled={!canEdit} rows={5} className={inputClass} />
          </InputGroup>
          <label className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[#f8faf6] px-4 py-3 text-sm text-[var(--foreground)]"><input type="checkbox" {...register("ip_evidence_file_required")} disabled={!canEdit} /> Evidence file required</label>
        </section>
      ) : null}
      {performanceType === "report" ? (
        <section className="grid gap-5 md:grid-cols-2">
          <InputGroup label="Report type">
            <input {...register("report_type")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.report_type?.message} />
          </InputGroup>
          <InputGroup label="Report title">
            <input {...register("report_title")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.report_title?.message} />
          </InputGroup>
          <InputGroup label="Published date">
            <input type="date" {...register("published_date")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.published_date?.message} />
          </InputGroup>
          <InputGroup label="Submitted to">
            <input {...register("submitted_to")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Contribution rate">
            <input {...register("contribution_rate")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Keywords" hint="Comma-separated">
            <input {...register("report_keywords_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Related project text">
            <input {...register("report_related_project_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Visibility scope note">
            <input {...register("visibility_scope_note")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Summary">
            <textarea {...register("report_summary")} disabled={!canEdit} rows={5} className={inputClass} />
          </InputGroup>
          <label className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[#f8faf6] px-4 py-3 text-sm text-[var(--foreground)]"><input type="checkbox" {...register("report_evidence_file_required")} disabled={!canEdit} /> Evidence file required</label>
        </section>
      ) : null}

      {performanceType === "conference" ? (
        <section className="grid gap-5 md:grid-cols-2">
          <InputGroup label="Conference name">
            <input {...register("conference_name")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.conference_name?.message} />
          </InputGroup>
          <InputGroup label="Presentation title">
            <input {...register("presentation_title")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.presentation_title?.message} />
          </InputGroup>
          <InputGroup label="Presentation date">
            <input type="date" {...register("presentation_date")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Host country">
            <input {...register("host_country")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Venue">
            <input {...register("venue")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Online / offline type">
            <select {...register("online_offline_type")} disabled={!canEdit} className={inputClass}>
              {CONFERENCE_MODE_TYPES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </InputGroup>
          <InputGroup label="Presenter names" hint="Comma-separated">
            <input {...register("presenter_names_text")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.presenter_names_text?.message} />
          </InputGroup>
          <InputGroup label="Keywords" hint="Comma-separated">
            <input {...register("conference_keywords_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Abstract">
            <textarea {...register("conference_abstract")} disabled={!canEdit} rows={5} className={inputClass} />
          </InputGroup>
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[#f8faf6] px-4 py-3 text-sm text-[var(--foreground)]">
            <label className="flex items-center gap-2"><input type="checkbox" {...register("international_flag")} disabled={!canEdit} /> International conference</label>
            <label className="flex items-center gap-2"><input type="checkbox" {...register("journal_publication_flag")} disabled={!canEdit} /> Related journal publication</label>
            <label className="flex items-center gap-2"><input type="checkbox" {...register("conference_evidence_file_required")} disabled={!canEdit} /> Evidence file required</label>
          </div>
        </section>
      ) : null}
      {performanceType === "award" ? (
        <section className="grid gap-5 md:grid-cols-2">
          <InputGroup label="Award name">
            <input {...register("award_name")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.award_name?.message} />
          </InputGroup>
          <InputGroup label="Award date">
            <input type="date" {...register("award_date")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Awarding organization">
            <input {...register("awarding_organization")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Award level">
            <input {...register("award_level")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Award category">
            <input {...register("award_category")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Recipient type">
            <select {...register("recipient_type")} disabled={!canEdit} className={inputClass}>
              {AWARD_RECIPIENT_TYPES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </InputGroup>
          <InputGroup label="Recipient names" hint="Comma-separated">
            <input {...register("recipient_names_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Description">
            <textarea {...register("award_description")} disabled={!canEdit} rows={5} className={inputClass} />
          </InputGroup>
          <label className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[#f8faf6] px-4 py-3 text-sm text-[var(--foreground)]"><input type="checkbox" {...register("award_evidence_file_required")} disabled={!canEdit} /> Evidence file required</label>
        </section>
      ) : null}

      {performanceType === "industry_project" ? (
        <section className="grid gap-5 md:grid-cols-2">
          <InputGroup label="Project name">
            <input {...register("project_name")} disabled={!canEdit} className={inputClass} />
            <FieldError message={errors.project_name?.message} />
          </InputGroup>
          <InputGroup label="Role in project">
            <input {...register("role_in_project")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Start date">
            <input type="date" {...register("project_start_date")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="End date">
            <input type="date" {...register("project_end_date")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Linked course">
            <select {...register("related_course_id")} disabled={!canEdit} className={inputClass}>
              <option value="">No course selected</option>
              {baseData.courses.map((course) => (
                <option key={course.course_id} value={course.course_id}>
                  {course.course_name}
                </option>
              ))}
            </select>
          </InputGroup>
          <InputGroup label="Linked partner company">
            <select {...register("related_partner_company_id")} disabled={!canEdit} className={inputClass}>
              <option value="">No company selected</option>
              {baseData.partnerCompanies.map((company) => (
                <option key={company.company_id} value={company.company_id}>
                  {company.company_name}
                </option>
              ))}
            </select>
          </InputGroup>
          <InputGroup label="Partner company snapshot">
            <input
              {...register("partner_company_name_snapshot")}
              disabled={!canEdit}
              placeholder={selectedPartnerCompany?.company_name ?? ""}
              className={inputClass}
            />
          </InputGroup>
          <InputGroup label="Participating student IDs" hint="Comma-separated IDs">
            <input {...register("participating_student_ids_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Participating professor IDs" hint="Comma-separated IDs">
            <input {...register("participating_professor_ids_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Tech stack or skill tags" hint="Comma-separated">
            <input {...register("tech_stack_or_skill_tags_text")} disabled={!canEdit} className={inputClass} />
          </InputGroup>
          <InputGroup label="Project background">
            <textarea {...register("project_background")} disabled={!canEdit} rows={4} className={inputClass} />
            <FieldError message={errors.project_background?.message} />
          </InputGroup>
          <InputGroup label="Project goal">
            <textarea {...register("project_goal")} disabled={!canEdit} rows={4} className={inputClass} />
            <FieldError message={errors.project_goal?.message} />
          </InputGroup>
          <InputGroup label="Project description">
            <textarea {...register("project_description")} disabled={!canEdit} rows={5} className={inputClass} />
            <FieldError message={errors.project_description?.message} />
          </InputGroup>
          <InputGroup label="Outcomes">
            <textarea {...register("outcomes")} disabled={!canEdit} rows={4} className={inputClass} />
            <FieldError message={errors.outcomes?.message} />
          </InputGroup>
          <label className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[#f8faf6] px-4 py-3 text-sm text-[var(--foreground)]"><input type="checkbox" {...register("industry_project_evidence_file_required")} disabled={!canEdit} /> Evidence file required</label>
        </section>
      ) : null}

      {feedback ? (
        <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent)]">
          {feedback}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={!canEdit || isPending || isSubmitting}
          className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {isPending || isSubmitting ? "Saving..." : mode === "create" ? "Create draft" : "Save draft"}
        </button>
        <span className="inline-flex rounded-full border border-[var(--border)] px-5 py-2.5 text-sm text-[var(--muted)]">
          Attachments are placeholder-only in this step.
        </span>
      </div>
    </form>
  );
}
