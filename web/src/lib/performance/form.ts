import { z } from "zod";

import { type BaseDataSnapshot } from "@/types/base-data";
import {
  AWARD_RECIPIENT_TYPES,
  CONFERENCE_MODE_TYPES,
  getEmptyDetailPayload,
  INTELLECTUAL_PROPERTY_TYPES,
  PAPER_INDEX_TYPES,
  type PerformanceBase,
  type PerformanceDetail,
  type PerformanceType,
  type PerformanceVisibility,
  type SavePerformanceInput,
} from "@/types/performance";

const csvText = z.string().trim();
const dateText = z.string().trim();

export const performanceFormSchema = z
  .object({
    performance_type: z.enum([
      "paper",
      "ip",
      "report",
      "conference",
      "award",
      "industry_project",
    ]),
    subtype: z.string().trim(),
    title: z.string().trim().min(1, "Title is required."),
    summary: z.string().trim(),
    visibility: z.enum(["private", "internal", "report_only"]),
    occurred_at: dateText,
    start_date: dateText,
    end_date: dateText,
    semester: z.string().trim().min(1, "Semester is required."),
    academic_year: z.coerce.number().int().min(2000).max(2100),
    related_course_ids: z.array(z.string()).default([]),
    related_company_ids: z.array(z.string()).default([]),
    related_user_ids_text: csvText,
    advisor_professor_ids_text: csvText,
    tags: z.array(z.string()).default([]),
    attachment_ids_text: csvText,

    paper_title: z.string().trim(),
    journal_name: z.string().trim(),
    publication_date: dateText,
    authors_text: csvText,
    author_role: z.string().trim(),
    doi: z.string().trim(),
    issn: z.string().trim(),
    country: z.string().trim(),
    index_type: z.enum(PAPER_INDEX_TYPES),
    abstract: z.string().trim(),
    keywords_text: csvText,
    volume: z.string().trim(),
    issue: z.string().trim(),
    pages: z.string().trim(),
    corresponding_author_flag: z.boolean(),
    first_author_flag: z.boolean(),
    related_project_text: z.string().trim(),
    evidence_file_required: z.boolean(),

    ip_type: z.enum(INTELLECTUAL_PROPERTY_TYPES),
    ip_title: z.string().trim(),
    application_number: z.string().trim(),
    registration_number: z.string().trim(),
    application_date: dateText,
    registration_date: dateText,
    ip_country: z.string().trim(),
    inventors_text: csvText,
    assignees_text: csvText,
    status_text: z.string().trim(),
    ip_abstract: z.string().trim(),
    related_organization: z.string().trim(),
    ip_evidence_file_required: z.boolean(),

    report_type: z.string().trim(),
    report_title: z.string().trim(),
    published_date: dateText,
    submitted_to: z.string().trim(),
    report_summary: z.string().trim(),
    report_keywords_text: csvText,
    contribution_rate: z.string().trim(),
    report_related_project_text: z.string().trim(),
    visibility_scope_note: z.string().trim(),
    report_evidence_file_required: z.boolean(),

    conference_name: z.string().trim(),
    presentation_title: z.string().trim(),
    presentation_date: dateText,
    host_country: z.string().trim(),
    venue: z.string().trim(),
    online_offline_type: z.enum(CONFERENCE_MODE_TYPES),
    international_flag: z.boolean(),
    presenter_names_text: csvText,
    journal_publication_flag: z.boolean(),
    conference_abstract: z.string().trim(),
    conference_keywords_text: csvText,
    conference_evidence_file_required: z.boolean(),

    award_name: z.string().trim(),
    award_date: dateText,
    awarding_organization: z.string().trim(),
    award_level: z.string().trim(),
    award_category: z.string().trim(),
    recipient_type: z.enum(AWARD_RECIPIENT_TYPES),
    recipient_names_text: csvText,
    award_description: z.string().trim(),
    award_evidence_file_required: z.boolean(),

    project_name: z.string().trim(),
    project_start_date: dateText,
    project_end_date: dateText,
    related_course_id: z.string().trim(),
    related_partner_company_id: z.string().trim(),
    partner_company_name_snapshot: z.string().trim(),
    project_background: z.string().trim(),
    project_goal: z.string().trim(),
    project_description: z.string().trim(),
    outcomes: z.string().trim(),
    participating_student_ids_text: csvText,
    participating_professor_ids_text: csvText,
    role_in_project: z.string().trim(),
    tech_stack_or_skill_tags_text: csvText,
    industry_project_evidence_file_required: z.boolean(),
  })
  .superRefine((values, ctx) => {
    const required = (condition: boolean, path: string, message: string) => {
      if (!condition) {
        ctx.addIssue({ code: "custom", path: [path], message });
      }
    };

    switch (values.performance_type) {
      case "paper":
        required(values.paper_title.length > 0, "paper_title", "Paper title is required.");
        required(values.journal_name.length > 0, "journal_name", "Journal name is required.");
        required(
          values.publication_date.length > 0,
          "publication_date",
          "Publication date is required.",
        );
        required(values.authors_text.length > 0, "authors_text", "At least one author is required.");
        break;
      case "ip":
        required(values.ip_title.length > 0, "ip_title", "IP title is required.");
        required(
          values.application_number.length > 0 || values.registration_number.length > 0,
          "application_number",
          "Application number or registration number is required.",
        );
        required(values.ip_country.length > 0, "ip_country", "Country is required.");
        break;
      case "report":
        required(values.report_type.length > 0, "report_type", "Report type is required.");
        required(values.report_title.length > 0, "report_title", "Report title is required.");
        required(values.published_date.length > 0, "published_date", "Published date is required.");
        break;
      case "conference":
        required(
          values.conference_name.length > 0,
          "conference_name",
          "Conference name is required.",
        );
        required(
          values.presentation_title.length > 0,
          "presentation_title",
          "Presentation title is required.",
        );
        required(
          values.presenter_names_text.length > 0,
          "presenter_names_text",
          "Presenter names are required.",
        );
        break;
      case "award":
        required(values.award_name.length > 0, "award_name", "Award name is required.");
        required(
          values.awarding_organization.length > 0,
          "awarding_organization",
          "Awarding organization is required.",
        );
        break;
      case "industry_project":
        required(values.project_name.length > 0, "project_name", "Project name is required.");
        required(
          values.project_background.length > 0,
          "project_background",
          "Project background is required.",
        );
        required(values.project_goal.length > 0, "project_goal", "Project goal is required.");
        required(
          values.project_description.length > 0,
          "project_description",
          "Project description is required.",
        );
        required(values.outcomes.length > 0, "outcomes", "Outcomes are required.");
        break;
    }
  });

export type PerformanceFormValues = z.infer<typeof performanceFormSchema>;

function splitCsv(text: string) {
  return text
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function toCsv(values: string[] | undefined) {
  return values?.join(", ") ?? "";
}

export function getPerformanceFormDefaultValues(
  performanceType: PerformanceType,
  performance?: PerformanceBase | null,
  detail?: PerformanceDetail | null,
) {
  const common = {
    performance_type: performanceType,
    subtype: performance?.subtype ?? "",
    title: performance?.title ?? "",
    summary: performance?.summary ?? "",
    visibility: (performance?.visibility ?? "private") as PerformanceVisibility,
    occurred_at: performance?.occurred_at ?? "",
    start_date: performance?.start_date ?? "",
    end_date: performance?.end_date ?? "",
    semester: performance?.semester ?? "2026-1",
    academic_year: performance?.academic_year ?? 2026,
    related_course_ids: performance?.related_course_ids ?? [],
    related_company_ids: performance?.related_company_ids ?? [],
    related_user_ids_text: toCsv(performance?.related_user_ids),
    advisor_professor_ids_text: toCsv(performance?.advisor_professor_ids),
    tags: performance?.tags ?? [],
    attachment_ids_text: toCsv(performance?.attachment_ids),
  };

  switch (performanceType) {
    case "paper": {
      const payload = (detail?.payload ?? getEmptyDetailPayload("paper")) as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { paper_title: string }
      >;
      return {
        ...common,
        paper_title: payload.paper_title,
        journal_name: payload.journal_name,
        publication_date: payload.publication_date,
        authors_text: toCsv(payload.authors),
        author_role: payload.author_role,
        doi: payload.doi,
        issn: payload.issn,
        country: payload.country,
        index_type: payload.index_type,
        abstract: payload.abstract,
        keywords_text: toCsv(payload.keywords),
        volume: payload.volume,
        issue: payload.issue,
        pages: payload.pages,
        corresponding_author_flag: payload.corresponding_author_flag,
        first_author_flag: payload.first_author_flag,
        related_project_text: payload.related_project_text,
        evidence_file_required: payload.evidence_file_required,
        ip_type: "patent",
        ip_title: "",
        application_number: "",
        registration_number: "",
        application_date: "",
        registration_date: "",
        ip_country: "",
        inventors_text: "",
        assignees_text: "",
        status_text: "",
        ip_abstract: "",
        related_organization: "",
        ip_evidence_file_required: true,
        report_type: "",
        report_title: "",
        published_date: "",
        submitted_to: "",
        report_summary: "",
        report_keywords_text: "",
        contribution_rate: "",
        report_related_project_text: "",
        visibility_scope_note: "",
        report_evidence_file_required: true,
        conference_name: "",
        presentation_title: "",
        presentation_date: "",
        host_country: "",
        venue: "",
        online_offline_type: "offline" as const,
        international_flag: false,
        presenter_names_text: "",
        journal_publication_flag: false,
        conference_abstract: "",
        conference_keywords_text: "",
        conference_evidence_file_required: true,
        award_name: "",
        award_date: "",
        awarding_organization: "",
        award_level: "",
        award_category: "",
        recipient_type: "individual" as const,
        recipient_names_text: "",
        award_description: "",
        award_evidence_file_required: true,
        project_name: "",
        project_start_date: "",
        project_end_date: "",
        related_course_id: "",
        related_partner_company_id: "",
        partner_company_name_snapshot: "",
        project_background: "",
        project_goal: "",
        project_description: "",
        outcomes: "",
        participating_student_ids_text: "",
        participating_professor_ids_text: "",
        role_in_project: "",
        tech_stack_or_skill_tags_text: "",
        industry_project_evidence_file_required: true,
      } satisfies PerformanceFormValues;
    }
    case "ip": {
      const payload = (detail?.payload ?? getEmptyDetailPayload("ip")) as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { ip_type: string }
      >;
      return {
        ...common,
        paper_title: "",
        journal_name: "",
        publication_date: "",
        authors_text: "",
        author_role: "",
        doi: "",
        issn: "",
        country: "",
        index_type: "ETC" as const,
        abstract: "",
        keywords_text: "",
        volume: "",
        issue: "",
        pages: "",
        corresponding_author_flag: false,
        first_author_flag: false,
        related_project_text: "",
        evidence_file_required: true,
        ip_type: payload.ip_type,
        ip_title: payload.title,
        application_number: payload.application_number,
        registration_number: payload.registration_number,
        application_date: payload.application_date,
        registration_date: payload.registration_date,
        ip_country: payload.country,
        inventors_text: toCsv(payload.inventors),
        assignees_text: toCsv(payload.assignees),
        status_text: payload.status_text,
        ip_abstract: payload.abstract,
        related_organization: payload.related_organization,
        ip_evidence_file_required: payload.evidence_file_required,
        report_type: "",
        report_title: "",
        published_date: "",
        submitted_to: "",
        report_summary: "",
        report_keywords_text: "",
        contribution_rate: "",
        report_related_project_text: "",
        visibility_scope_note: "",
        report_evidence_file_required: true,
        conference_name: "",
        presentation_title: "",
        presentation_date: "",
        host_country: "",
        venue: "",
        online_offline_type: "offline" as const,
        international_flag: false,
        presenter_names_text: "",
        journal_publication_flag: false,
        conference_abstract: "",
        conference_keywords_text: "",
        conference_evidence_file_required: true,
        award_name: "",
        award_date: "",
        awarding_organization: "",
        award_level: "",
        award_category: "",
        recipient_type: "individual" as const,
        recipient_names_text: "",
        award_description: "",
        award_evidence_file_required: true,
        project_name: "",
        project_start_date: "",
        project_end_date: "",
        related_course_id: "",
        related_partner_company_id: "",
        partner_company_name_snapshot: "",
        project_background: "",
        project_goal: "",
        project_description: "",
        outcomes: "",
        participating_student_ids_text: "",
        participating_professor_ids_text: "",
        role_in_project: "",
        tech_stack_or_skill_tags_text: "",
        industry_project_evidence_file_required: true,
      } satisfies PerformanceFormValues;
    }
    case "report": {
      const payload = (detail?.payload ?? getEmptyDetailPayload("report")) as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { report_type: string }
      >;
      return {
        ...common,
        paper_title: "",
        journal_name: "",
        publication_date: "",
        authors_text: "",
        author_role: "",
        doi: "",
        issn: "",
        country: "",
        index_type: "ETC" as const,
        abstract: "",
        keywords_text: "",
        volume: "",
        issue: "",
        pages: "",
        corresponding_author_flag: false,
        first_author_flag: false,
        related_project_text: "",
        evidence_file_required: true,
        ip_type: "patent" as const,
        ip_title: "",
        application_number: "",
        registration_number: "",
        application_date: "",
        registration_date: "",
        ip_country: "",
        inventors_text: "",
        assignees_text: "",
        status_text: "",
        ip_abstract: "",
        related_organization: "",
        ip_evidence_file_required: true,
        report_type: payload.report_type,
        report_title: payload.title,
        published_date: payload.published_date,
        submitted_to: payload.submitted_to,
        report_summary: payload.summary,
        report_keywords_text: toCsv(payload.keywords),
        contribution_rate: payload.contribution_rate,
        report_related_project_text: payload.related_project_text,
        visibility_scope_note: payload.visibility_scope_note,
        report_evidence_file_required: payload.evidence_file_required,
        conference_name: "",
        presentation_title: "",
        presentation_date: "",
        host_country: "",
        venue: "",
        online_offline_type: "offline" as const,
        international_flag: false,
        presenter_names_text: "",
        journal_publication_flag: false,
        conference_abstract: "",
        conference_keywords_text: "",
        conference_evidence_file_required: true,
        award_name: "",
        award_date: "",
        awarding_organization: "",
        award_level: "",
        award_category: "",
        recipient_type: "individual" as const,
        recipient_names_text: "",
        award_description: "",
        award_evidence_file_required: true,
        project_name: "",
        project_start_date: "",
        project_end_date: "",
        related_course_id: "",
        related_partner_company_id: "",
        partner_company_name_snapshot: "",
        project_background: "",
        project_goal: "",
        project_description: "",
        outcomes: "",
        participating_student_ids_text: "",
        participating_professor_ids_text: "",
        role_in_project: "",
        tech_stack_or_skill_tags_text: "",
        industry_project_evidence_file_required: true,
      } satisfies PerformanceFormValues;
    }
    case "conference": {
      const payload = (detail?.payload ?? getEmptyDetailPayload("conference")) as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { conference_name: string }
      >;
      return {
        ...common,
        paper_title: "",
        journal_name: "",
        publication_date: "",
        authors_text: "",
        author_role: "",
        doi: "",
        issn: "",
        country: "",
        index_type: "ETC" as const,
        abstract: "",
        keywords_text: "",
        volume: "",
        issue: "",
        pages: "",
        corresponding_author_flag: false,
        first_author_flag: false,
        related_project_text: "",
        evidence_file_required: true,
        ip_type: "patent" as const,
        ip_title: "",
        application_number: "",
        registration_number: "",
        application_date: "",
        registration_date: "",
        ip_country: "",
        inventors_text: "",
        assignees_text: "",
        status_text: "",
        ip_abstract: "",
        related_organization: "",
        ip_evidence_file_required: true,
        report_type: "",
        report_title: "",
        published_date: "",
        submitted_to: "",
        report_summary: "",
        report_keywords_text: "",
        contribution_rate: "",
        report_related_project_text: "",
        visibility_scope_note: "",
        report_evidence_file_required: true,
        conference_name: payload.conference_name,
        presentation_title: payload.presentation_title,
        presentation_date: payload.presentation_date,
        host_country: payload.host_country,
        venue: payload.venue,
        online_offline_type: payload.online_offline_type,
        international_flag: payload.international_flag,
        presenter_names_text: toCsv(payload.presenter_names),
        journal_publication_flag: payload.journal_publication_flag,
        conference_abstract: payload.abstract,
        conference_keywords_text: toCsv(payload.keywords),
        conference_evidence_file_required: payload.evidence_file_required,
        award_name: "",
        award_date: "",
        awarding_organization: "",
        award_level: "",
        award_category: "",
        recipient_type: "individual" as const,
        recipient_names_text: "",
        award_description: "",
        award_evidence_file_required: true,
        project_name: "",
        project_start_date: "",
        project_end_date: "",
        related_course_id: "",
        related_partner_company_id: "",
        partner_company_name_snapshot: "",
        project_background: "",
        project_goal: "",
        project_description: "",
        outcomes: "",
        participating_student_ids_text: "",
        participating_professor_ids_text: "",
        role_in_project: "",
        tech_stack_or_skill_tags_text: "",
        industry_project_evidence_file_required: true,
      } satisfies PerformanceFormValues;
    }
    case "award": {
      const payload = (detail?.payload ?? getEmptyDetailPayload("award")) as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { award_name: string }
      >;
      return {
        ...common,
        paper_title: "",
        journal_name: "",
        publication_date: "",
        authors_text: "",
        author_role: "",
        doi: "",
        issn: "",
        country: "",
        index_type: "ETC" as const,
        abstract: "",
        keywords_text: "",
        volume: "",
        issue: "",
        pages: "",
        corresponding_author_flag: false,
        first_author_flag: false,
        related_project_text: "",
        evidence_file_required: true,
        ip_type: "patent" as const,
        ip_title: "",
        application_number: "",
        registration_number: "",
        application_date: "",
        registration_date: "",
        ip_country: "",
        inventors_text: "",
        assignees_text: "",
        status_text: "",
        ip_abstract: "",
        related_organization: "",
        ip_evidence_file_required: true,
        report_type: "",
        report_title: "",
        published_date: "",
        submitted_to: "",
        report_summary: "",
        report_keywords_text: "",
        contribution_rate: "",
        report_related_project_text: "",
        visibility_scope_note: "",
        report_evidence_file_required: true,
        conference_name: "",
        presentation_title: "",
        presentation_date: "",
        host_country: "",
        venue: "",
        online_offline_type: "offline" as const,
        international_flag: false,
        presenter_names_text: "",
        journal_publication_flag: false,
        conference_abstract: "",
        conference_keywords_text: "",
        conference_evidence_file_required: true,
        award_name: payload.award_name,
        award_date: payload.award_date,
        awarding_organization: payload.awarding_organization,
        award_level: payload.award_level,
        award_category: payload.award_category,
        recipient_type: payload.recipient_type,
        recipient_names_text: toCsv(payload.recipient_names),
        award_description: payload.description,
        award_evidence_file_required: payload.evidence_file_required,
        project_name: "",
        project_start_date: "",
        project_end_date: "",
        related_course_id: "",
        related_partner_company_id: "",
        partner_company_name_snapshot: "",
        project_background: "",
        project_goal: "",
        project_description: "",
        outcomes: "",
        participating_student_ids_text: "",
        participating_professor_ids_text: "",
        role_in_project: "",
        tech_stack_or_skill_tags_text: "",
        industry_project_evidence_file_required: true,
      } satisfies PerformanceFormValues;
    }
    case "industry_project": {
      const payload = (detail?.payload ?? getEmptyDetailPayload("industry_project")) as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { project_name: string }
      >;
      return {
        ...common,
        paper_title: "",
        journal_name: "",
        publication_date: "",
        authors_text: "",
        author_role: "",
        doi: "",
        issn: "",
        country: "",
        index_type: "ETC" as const,
        abstract: "",
        keywords_text: "",
        volume: "",
        issue: "",
        pages: "",
        corresponding_author_flag: false,
        first_author_flag: false,
        related_project_text: "",
        evidence_file_required: true,
        ip_type: "patent" as const,
        ip_title: "",
        application_number: "",
        registration_number: "",
        application_date: "",
        registration_date: "",
        ip_country: "",
        inventors_text: "",
        assignees_text: "",
        status_text: "",
        ip_abstract: "",
        related_organization: "",
        ip_evidence_file_required: true,
        report_type: "",
        report_title: "",
        published_date: "",
        submitted_to: "",
        report_summary: "",
        report_keywords_text: "",
        contribution_rate: "",
        report_related_project_text: "",
        visibility_scope_note: "",
        report_evidence_file_required: true,
        conference_name: "",
        presentation_title: "",
        presentation_date: "",
        host_country: "",
        venue: "",
        online_offline_type: "offline" as const,
        international_flag: false,
        presenter_names_text: "",
        journal_publication_flag: false,
        conference_abstract: "",
        conference_keywords_text: "",
        conference_evidence_file_required: true,
        award_name: "",
        award_date: "",
        awarding_organization: "",
        award_level: "",
        award_category: "",
        recipient_type: "individual" as const,
        recipient_names_text: "",
        award_description: "",
        award_evidence_file_required: true,
        project_name: payload.project_name,
        project_start_date: payload.start_date,
        project_end_date: payload.end_date,
        related_course_id: payload.related_course_id,
        related_partner_company_id: payload.related_partner_company_id,
        partner_company_name_snapshot: payload.partner_company_name_snapshot,
        project_background: payload.project_background,
        project_goal: payload.project_goal,
        project_description: payload.project_description,
        outcomes: payload.outcomes,
        participating_student_ids_text: toCsv(payload.participating_student_ids),
        participating_professor_ids_text: toCsv(payload.participating_professor_ids),
        role_in_project: payload.role_in_project,
        tech_stack_or_skill_tags_text: toCsv(payload.tech_stack_or_skill_tags),
        industry_project_evidence_file_required: payload.evidence_file_required,
      } satisfies PerformanceFormValues;
    }
  }
}

export function buildPerformanceSaveInput(
  values: PerformanceFormValues,
  ownerUserId: string,
  actorUserId: string,
  baseData: Pick<BaseDataSnapshot, "partnerCompanies">,
  performanceId?: string,
): SavePerformanceInput {
  const relatedCourseIds =
    values.performance_type === "industry_project"
      ? Array.from(new Set([values.related_course_id, ...values.related_course_ids].filter(Boolean)))
      : values.related_course_ids.filter(Boolean);
  const relatedCompanyIds =
    values.performance_type === "industry_project"
      ? Array.from(
          new Set([values.related_partner_company_id, ...values.related_company_ids].filter(Boolean)),
        )
      : values.related_company_ids.filter(Boolean);

  const common = {
    performance_id: performanceId,
    owner_user_id: ownerUserId,
    actor_user_id: actorUserId,
    performance_type: values.performance_type,
    subtype: values.subtype || undefined,
    title: values.title,
    summary: values.summary,
    visibility: values.visibility,
    occurred_at: values.occurred_at || null,
    start_date:
      values.performance_type === "industry_project"
        ? values.project_start_date || null
        : values.start_date || null,
    end_date:
      values.performance_type === "industry_project"
        ? values.project_end_date || null
        : values.end_date || null,
    semester: values.semester,
    academic_year: values.academic_year,
    related_course_ids: relatedCourseIds,
    related_company_ids: relatedCompanyIds,
    related_user_ids: splitCsv(values.related_user_ids_text),
    advisor_professor_ids: splitCsv(values.advisor_professor_ids_text),
    tags: values.tags,
    attachment_ids: splitCsv(values.attachment_ids_text),
  };

  switch (values.performance_type) {
    case "paper":
      return {
        ...common,
        detail_payload: {
          paper_title: values.paper_title,
          journal_name: values.journal_name,
          publication_date: values.publication_date,
          authors: splitCsv(values.authors_text),
          author_role: values.author_role,
          doi: values.doi,
          issn: values.issn,
          country: values.country,
          index_type: values.index_type,
          abstract: values.abstract,
          keywords: splitCsv(values.keywords_text),
          volume: values.volume,
          issue: values.issue,
          pages: values.pages,
          corresponding_author_flag: values.corresponding_author_flag,
          first_author_flag: values.first_author_flag,
          related_project_text: values.related_project_text,
          evidence_file_required: values.evidence_file_required,
        },
      };
    case "ip":
      return {
        ...common,
        detail_payload: {
          ip_type: values.ip_type,
          title: values.ip_title,
          application_number: values.application_number,
          registration_number: values.registration_number,
          application_date: values.application_date,
          registration_date: values.registration_date,
          country: values.ip_country,
          inventors: splitCsv(values.inventors_text),
          assignees: splitCsv(values.assignees_text),
          status_text: values.status_text,
          abstract: values.ip_abstract,
          related_organization: values.related_organization,
          evidence_file_required: values.ip_evidence_file_required,
        },
      };
    case "report":
      return {
        ...common,
        detail_payload: {
          report_type: values.report_type,
          title: values.report_title,
          published_date: values.published_date,
          submitted_to: values.submitted_to,
          summary: values.report_summary,
          keywords: splitCsv(values.report_keywords_text),
          contribution_rate: values.contribution_rate,
          related_project_text: values.report_related_project_text,
          visibility_scope_note: values.visibility_scope_note,
          evidence_file_required: values.report_evidence_file_required,
        },
      };
    case "conference":
      return {
        ...common,
        detail_payload: {
          conference_name: values.conference_name,
          presentation_title: values.presentation_title,
          presentation_date: values.presentation_date,
          host_country: values.host_country,
          venue: values.venue,
          online_offline_type: values.online_offline_type,
          international_flag: values.international_flag,
          presenter_names: splitCsv(values.presenter_names_text),
          journal_publication_flag: values.journal_publication_flag,
          abstract: values.conference_abstract,
          keywords: splitCsv(values.conference_keywords_text),
          evidence_file_required: values.conference_evidence_file_required,
        },
      };
    case "award":
      return {
        ...common,
        detail_payload: {
          award_name: values.award_name,
          award_date: values.award_date,
          awarding_organization: values.awarding_organization,
          award_level: values.award_level,
          award_category: values.award_category,
          recipient_type: values.recipient_type,
          recipient_names: splitCsv(values.recipient_names_text),
          description: values.award_description,
          evidence_file_required: values.award_evidence_file_required,
        },
      };
    case "industry_project": {
      const companySnapshot =
        values.partner_company_name_snapshot ||
        baseData.partnerCompanies.find(
          (company) => company.company_id === values.related_partner_company_id,
        )?.company_name ||
        "";

      return {
        ...common,
        detail_payload: {
          project_name: values.project_name,
          start_date: values.project_start_date,
          end_date: values.project_end_date,
          related_course_id: values.related_course_id,
          related_partner_company_id: values.related_partner_company_id,
          partner_company_name_snapshot: companySnapshot,
          project_background: values.project_background,
          project_goal: values.project_goal,
          project_description: values.project_description,
          outcomes: values.outcomes,
          participating_student_ids: splitCsv(values.participating_student_ids_text),
          participating_professor_ids: splitCsv(values.participating_professor_ids_text),
          role_in_project: values.role_in_project,
          tech_stack_or_skill_tags: splitCsv(values.tech_stack_or_skill_tags_text),
          evidence_file_required: values.industry_project_evidence_file_required,
        },
      };
    }
  }
}

export function getPerformanceDetailDisplayEntries(detail: PerformanceDetail | null) {
  if (!detail) {
    return [];
  }

  switch (detail.performance_type) {
    case "paper": {
      const payload = detail.payload as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { paper_title: string }
      >;
      return [
        ["Paper title", payload.paper_title],
        ["Journal", payload.journal_name],
        ["Publication date", payload.publication_date],
        ["Authors", payload.authors.join(", ")],
        ["Author role", payload.author_role],
        ["Index type", payload.index_type],
        ["DOI", payload.doi],
        ["ISSN", payload.issn],
        ["Keywords", payload.keywords.join(", ")],
      ];
    }
    case "ip": {
      const payload = detail.payload as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { ip_type: string }
      >;
      return [
        ["IP type", payload.ip_type],
        ["Title", payload.title],
        ["Application no.", payload.application_number],
        ["Registration no.", payload.registration_number],
        ["Country", payload.country],
        ["Inventors", payload.inventors.join(", ")],
        ["Status", payload.status_text],
      ];
    }
    case "report": {
      const payload = detail.payload as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { report_type: string }
      >;
      return [
        ["Report type", payload.report_type],
        ["Title", payload.title],
        ["Published date", payload.published_date],
        ["Submitted to", payload.submitted_to],
        ["Keywords", payload.keywords.join(", ")],
        ["Contribution rate", payload.contribution_rate],
      ];
    }
    case "conference": {
      const payload = detail.payload as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { conference_name: string }
      >;
      return [
        ["Conference", payload.conference_name],
        ["Presentation", payload.presentation_title],
        ["Presentation date", payload.presentation_date],
        ["Host country", payload.host_country],
        ["Venue", payload.venue],
        ["Presenters", payload.presenter_names.join(", ")],
      ];
    }
    case "award": {
      const payload = detail.payload as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { award_name: string }
      >;
      return [
        ["Award name", payload.award_name],
        ["Award date", payload.award_date],
        ["Organization", payload.awarding_organization],
        ["Level", payload.award_level],
        ["Recipient type", payload.recipient_type],
        ["Recipients", payload.recipient_names.join(", ")],
      ];
    }
    case "industry_project": {
      const payload = detail.payload as Extract<
        NonNullable<PerformanceDetail["payload"]>,
        { project_name: string }
      >;
      return [
        ["Project name", payload.project_name],
        ["Project period", `${payload.start_date} to ${payload.end_date}`],
        ["Course ID", payload.related_course_id],
        ["Partner company", payload.partner_company_name_snapshot],
        ["Role", payload.role_in_project],
        ["Tech stack", payload.tech_stack_or_skill_tags.join(", ")],
      ];
    }
  }
}
