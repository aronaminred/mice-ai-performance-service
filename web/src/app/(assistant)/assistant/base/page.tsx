import { redirect } from "next/navigation";

import { PageSection } from "@/components/layout/page-section";
import { requireUser } from "@/lib/auth/session";
import {
  getBaseDataSnapshot,
  toggleCourseActive,
  togglePartnerCompanyActive,
  toggleTaxonomyCodeActive,
  upsertCourse,
  upsertPartnerCompany,
  upsertTaxonomyCode,
} from "@/lib/firestore/base-data";

export default async function AssistantBasePage() {
  const user = await requireUser();
  const snapshot = await getBaseDataSnapshot();

  async function saveCourse(formData: FormData) {
    "use server";

    const courseCode = String(formData.get("course_code") ?? "").trim();
    const courseName = String(formData.get("course_name") ?? "").trim();
    const department = String(formData.get("department") ?? "").trim();
    const courseId = String(formData.get("course_id") ?? "").trim();

    if (!courseCode || !courseName || !department) {
      return;
    }

    await upsertCourse({
      courseId: courseId || undefined,
      courseCode,
      courseName,
      department,
      actorUserId: user.uid,
    });

    redirect("/assistant/base");
  }

  async function toggleCourse(formData: FormData) {
    "use server";

    const courseId = String(formData.get("course_id") ?? "");
    const active = String(formData.get("active") ?? "") === "true";
    if (!courseId) {
      return;
    }
    await toggleCourseActive({ courseId, active, actorUserId: user.uid });
    redirect("/assistant/base");
  }

  async function saveCompany(formData: FormData) {
    "use server";

    const companyName = String(formData.get("company_name") ?? "").trim();
    const industry = String(formData.get("industry") ?? "").trim();
    const contactName = String(formData.get("contact_name") ?? "").trim();
    const companyId = String(formData.get("company_id") ?? "").trim();

    if (!companyName || !industry) {
      return;
    }

    await upsertPartnerCompany({
      companyId: companyId || undefined,
      companyName,
      industry,
      contactName,
      actorUserId: user.uid,
    });

    redirect("/assistant/base");
  }

  async function toggleCompany(formData: FormData) {
    "use server";

    const companyId = String(formData.get("company_id") ?? "");
    const active = String(formData.get("active") ?? "") === "true";
    if (!companyId) {
      return;
    }
    await togglePartnerCompanyActive({ companyId, active, actorUserId: user.uid });
    redirect("/assistant/base");
  }

  async function saveTaxonomy(formData: FormData) {
    "use server";

    const category = String(formData.get("category") ?? "").trim();
    const code = String(formData.get("code") ?? "").trim();
    const label = String(formData.get("label") ?? "").trim();
    const taxonomyCodeId = String(formData.get("taxonomy_code_id") ?? "").trim();

    if (!category || !code || !label) {
      return;
    }

    await upsertTaxonomyCode({
      taxonomyCodeId: taxonomyCodeId || undefined,
      category,
      code,
      label,
      actorUserId: user.uid,
    });

    redirect("/assistant/base");
  }

  async function toggleTaxonomy(formData: FormData) {
    "use server";

    const taxonomyCodeId = String(formData.get("taxonomy_code_id") ?? "");
    const active = String(formData.get("active") ?? "") === "true";
    if (!taxonomyCodeId) {
      return;
    }
    await toggleTaxonomyCodeActive({ taxonomyCodeId, active, actorUserId: user.uid });
    redirect("/assistant/base");
  }

  return (
    <PageSection
      eyebrow="Assistant Base Data"
      title="Base Data Management"
      description="Assistants can create, update, and deactivate courses, partner companies, and taxonomy codes. Students consume only active records during performance input."
    >
      <div className="space-y-6">
        <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5 text-sm text-[var(--muted)]">
          Source: {snapshot.isMock ? "Mock fallback" : "Firestore"}.
          Active flags are used instead of hard delete so filtering and history remain stable.
        </div>

        <section className="grid gap-6 xl:grid-cols-3">
          <article className="space-y-4 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <div>
              <h2 className="text-lg font-semibold text-[var(--foreground)]">Courses</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Used by industry project performances and future filters.
              </p>
            </div>
            <form action={saveCourse} className="space-y-3">
              <input
                name="course_code"
                placeholder="Course code"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
              <input
                name="course_name"
                placeholder="Course name"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
              <input
                name="department"
                placeholder="Department"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
              <button
                type="submit"
                className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
              >
                Save course
              </button>
            </form>
            <div className="space-y-3">
              {snapshot.courses.map((course) => (
                <form
                  key={course.course_id}
                  action={saveCourse}
                  className="space-y-3 rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4"
                >
                  <input type="hidden" name="course_id" value={course.course_id} />
                  <input
                    name="course_code"
                    defaultValue={course.course_code}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                  <input
                    name="course_name"
                    defaultValue={course.course_name}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                  <input
                    name="department"
                    defaultValue={course.department}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
                    >
                      Update
                    </button>
                    <div className="text-sm text-[var(--muted)]">
                      Status: {course.active ? "active" : "inactive"}
                    </div>
                  </div>
                  <div>
                    <button
                      formAction={toggleCourse}
                      type="submit"
                      name="active"
                      value={String(!course.active)}
                      className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--foreground)]"
                    >
                      {course.active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </form>
              ))}
            </div>
          </article>

          <article className="space-y-4 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <div>
              <h2 className="text-lg font-semibold text-[var(--foreground)]">Partner Companies</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Linked to industry project drafts and future report filters.
              </p>
            </div>
            <form action={saveCompany} className="space-y-3">
              <input
                name="company_name"
                placeholder="Company name"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
              <input
                name="industry"
                placeholder="Industry"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
              <input
                name="contact_name"
                placeholder="Contact name"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
              <button
                type="submit"
                className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
              >
                Save company
              </button>
            </form>
            <div className="space-y-3">
              {snapshot.partnerCompanies.map((company) => (
                <form
                  key={company.company_id}
                  action={saveCompany}
                  className="space-y-3 rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4"
                >
                  <input type="hidden" name="company_id" value={company.company_id} />
                  <input
                    name="company_name"
                    defaultValue={company.company_name}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                  <input
                    name="industry"
                    defaultValue={company.industry}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                  <input
                    name="contact_name"
                    defaultValue={company.contact_name}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
                    >
                      Update
                    </button>
                    <div className="text-sm text-[var(--muted)]">
                      Status: {company.active ? "active" : "inactive"}
                    </div>
                  </div>
                  <div>
                    <button
                      formAction={toggleCompany}
                      type="submit"
                      name="active"
                      value={String(!company.active)}
                      className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--foreground)]"
                    >
                      {company.active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </form>
              ))}
            </div>
          </article>

          <article className="space-y-4 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
            <div>
              <h2 className="text-lg font-semibold text-[var(--foreground)]">Taxonomy Codes</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Stored as reusable tags for search, filtering, and report grouping.
              </p>
            </div>
            <form action={saveTaxonomy} className="space-y-3">
              <input
                name="category"
                placeholder="Category"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
              <input
                name="code"
                placeholder="Code"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
              <input
                name="label"
                placeholder="Label"
                className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
              />
              <button
                type="submit"
                className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
              >
                Save taxonomy code
              </button>
            </form>
            <div className="space-y-3">
              {snapshot.taxonomyCodes.map((taxonomyCode) => (
                <form
                  key={taxonomyCode.taxonomy_code_id}
                  action={saveTaxonomy}
                  className="space-y-3 rounded-2xl border border-[var(--border)] bg-[#f8faf6] p-4"
                >
                  <input
                    type="hidden"
                    name="taxonomy_code_id"
                    value={taxonomyCode.taxonomy_code_id}
                  />
                  <input
                    name="category"
                    defaultValue={taxonomyCode.category}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                  <input
                    name="code"
                    defaultValue={taxonomyCode.code}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                  <input
                    name="label"
                    defaultValue={taxonomyCode.label}
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
                  />
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
                    >
                      Update
                    </button>
                    <div className="text-sm text-[var(--muted)]">
                      Status: {taxonomyCode.active ? "active" : "inactive"}
                    </div>
                  </div>
                  <div>
                    <button
                      formAction={toggleTaxonomy}
                      type="submit"
                      name="active"
                      value={String(!taxonomyCode.active)}
                      className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--foreground)]"
                    >
                      {taxonomyCode.active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </form>
              ))}
            </div>
          </article>
        </section>
      </div>
    </PageSection>
  );
}
