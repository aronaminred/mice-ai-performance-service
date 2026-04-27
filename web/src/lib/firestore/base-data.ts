import "server-only";

import { randomUUID } from "crypto";

import { getAdminFirestore } from "@/lib/firebase/admin";
import {
  COURSE_COLLECTION,
  PARTNER_COMPANY_COLLECTION,
  TAXONOMY_CODE_COLLECTION,
  type BaseDataSnapshot,
  type Course,
  type PartnerCompany,
  type TaxonomyCode,
} from "@/types/base-data";

const MOCK_COURSES: Course[] = [
  {
    course_id: "course-demo-01",
    course_code: "IND-401",
    course_name: "Industry Project Studio",
    department: "Design Engineering",
    active: true,
    search_terms: ["ind-401", "industry project studio", "design engineering"],
    created_at: "2026-04-01T00:00:00.000Z",
    updated_at: "2026-04-01T00:00:00.000Z",
    updated_by: "assistant-demo",
  },
];

const MOCK_PARTNER_COMPANIES: PartnerCompany[] = [
  {
    company_id: "company-demo-01",
    company_name: "ABC Creative Lab",
    industry: "Exhibition Planning",
    contact_name: "Kim PM",
    active: true,
    search_terms: ["abc creative lab", "exhibition planning", "kim pm"],
    created_at: "2026-04-01T00:00:00.000Z",
    updated_at: "2026-04-01T00:00:00.000Z",
    updated_by: "assistant-demo",
  },
];

const MOCK_TAXONOMY_CODES: TaxonomyCode[] = [
  {
    taxonomy_code_id: "tax-demo-01",
    category: "competency",
    code: "COMMUNICATION",
    label: "Communication",
    active: true,
    search_terms: ["competency", "communication"],
    created_at: "2026-04-01T00:00:00.000Z",
    updated_at: "2026-04-01T00:00:00.000Z",
    updated_by: "assistant-demo",
  },
  {
    taxonomy_code_id: "tax-demo-02",
    category: "domain",
    code: "AI_CONTENT",
    label: "AI Content Planning",
    active: true,
    search_terms: ["domain", "ai content planning", "ai_content"],
    created_at: "2026-04-01T00:00:00.000Z",
    updated_at: "2026-04-01T00:00:00.000Z",
    updated_by: "assistant-demo",
  },
];

function now() {
  return new Date().toISOString();
}

function buildId(prefix: string) {
  return `${prefix}_${randomUUID().slice(0, 8)}`;
}

function buildSearchTerms(values: string[]) {
  return values
    .flatMap((value) => value.split(/\s+/))
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

function sortByName<T>(items: T[], getter: (item: T) => string) {
  return [...items].sort((a, b) => getter(a).localeCompare(getter(b)));
}

async function listCollection<T>(collection: string) {
  const db = getAdminFirestore();

  if (!db) {
    return null;
  }

  const snapshot = await db.collection(collection).get();
  return snapshot.docs.map((doc) => doc.data() as T);
}

export async function getBaseDataSnapshot(): Promise<BaseDataSnapshot> {
  const [courses, partnerCompanies, taxonomyCodes] = await Promise.all([
    listCollection<Course>(COURSE_COLLECTION),
    listCollection<PartnerCompany>(PARTNER_COMPANY_COLLECTION),
    listCollection<TaxonomyCode>(TAXONOMY_CODE_COLLECTION),
  ]);

  if (!courses || !partnerCompanies || !taxonomyCodes) {
    return {
      courses: sortByName(MOCK_COURSES, (course) => course.course_name),
      partnerCompanies: sortByName(MOCK_PARTNER_COMPANIES, (company) => company.company_name),
      taxonomyCodes: sortByName(MOCK_TAXONOMY_CODES, (code) => `${code.category}:${code.label}`),
      isMock: true,
    };
  }

  return {
    courses: sortByName(courses, (course) => course.course_name),
    partnerCompanies: sortByName(partnerCompanies, (company) => company.company_name),
    taxonomyCodes: sortByName(taxonomyCodes, (code) => `${code.category}:${code.label}`),
    isMock: false,
  };
}

export async function listActiveBaseData() {
  const snapshot = await getBaseDataSnapshot();

  return {
    courses: snapshot.courses.filter((course) => course.active),
    partnerCompanies: snapshot.partnerCompanies.filter((company) => company.active),
    taxonomyCodes: snapshot.taxonomyCodes.filter((code) => code.active),
    isMock: snapshot.isMock,
  };
}

export async function upsertCourse(input: {
  courseId?: string;
  courseCode: string;
  courseName: string;
  department: string;
  active?: boolean;
  actorUserId: string;
}) {
  const timestamp = now();
  const courseId = input.courseId?.trim() || buildId("course");
  const course: Course = {
    course_id: courseId,
    course_code: input.courseCode.trim(),
    course_name: input.courseName.trim(),
    department: input.department.trim(),
    active: input.active ?? true,
    search_terms: buildSearchTerms([input.courseCode, input.courseName, input.department]),
    created_at: timestamp,
    updated_at: timestamp,
    updated_by: input.actorUserId,
  };
  const db = getAdminFirestore();

  if (!db) {
    const existingIndex = MOCK_COURSES.findIndex((item) => item.course_id === courseId);
    if (existingIndex >= 0) {
      course.created_at = MOCK_COURSES[existingIndex].created_at;
      MOCK_COURSES[existingIndex] = course;
    } else {
      MOCK_COURSES.push(course);
    }
    return { course, isMock: true };
  }

  const docRef = db.collection(COURSE_COLLECTION).doc(courseId);
  const existing = await docRef.get();
  if (existing.exists) {
    course.created_at = (existing.data() as Course).created_at;
  }
  await docRef.set(course);
  return { course, isMock: false };
}

export async function toggleCourseActive(input: {
  courseId: string;
  active: boolean;
  actorUserId: string;
}) {
  const db = getAdminFirestore();
  const timestamp = now();

  if (!db) {
    const target = MOCK_COURSES.find((item) => item.course_id === input.courseId);
    if (!target) {
      return null;
    }
    target.active = input.active;
    target.updated_at = timestamp;
    target.updated_by = input.actorUserId;
    return { course: target, isMock: true };
  }

  await db.collection(COURSE_COLLECTION).doc(input.courseId).update({
    active: input.active,
    updated_at: timestamp,
    updated_by: input.actorUserId,
  });
  return { isMock: false };
}

export async function upsertPartnerCompany(input: {
  companyId?: string;
  companyName: string;
  industry: string;
  contactName: string;
  active?: boolean;
  actorUserId: string;
}) {
  const timestamp = now();
  const companyId = input.companyId?.trim() || buildId("company");
  const company: PartnerCompany = {
    company_id: companyId,
    company_name: input.companyName.trim(),
    industry: input.industry.trim(),
    contact_name: input.contactName.trim(),
    active: input.active ?? true,
    search_terms: buildSearchTerms([input.companyName, input.industry, input.contactName]),
    created_at: timestamp,
    updated_at: timestamp,
    updated_by: input.actorUserId,
  };
  const db = getAdminFirestore();

  if (!db) {
    const existingIndex = MOCK_PARTNER_COMPANIES.findIndex(
      (item) => item.company_id === companyId,
    );
    if (existingIndex >= 0) {
      company.created_at = MOCK_PARTNER_COMPANIES[existingIndex].created_at;
      MOCK_PARTNER_COMPANIES[existingIndex] = company;
    } else {
      MOCK_PARTNER_COMPANIES.push(company);
    }
    return { company, isMock: true };
  }

  const docRef = db.collection(PARTNER_COMPANY_COLLECTION).doc(companyId);
  const existing = await docRef.get();
  if (existing.exists) {
    company.created_at = (existing.data() as PartnerCompany).created_at;
  }
  await docRef.set(company);
  return { company, isMock: false };
}

export async function togglePartnerCompanyActive(input: {
  companyId: string;
  active: boolean;
  actorUserId: string;
}) {
  const db = getAdminFirestore();
  const timestamp = now();

  if (!db) {
    const target = MOCK_PARTNER_COMPANIES.find((item) => item.company_id === input.companyId);
    if (!target) {
      return null;
    }
    target.active = input.active;
    target.updated_at = timestamp;
    target.updated_by = input.actorUserId;
    return { company: target, isMock: true };
  }

  await db.collection(PARTNER_COMPANY_COLLECTION).doc(input.companyId).update({
    active: input.active,
    updated_at: timestamp,
    updated_by: input.actorUserId,
  });
  return { isMock: false };
}

export async function upsertTaxonomyCode(input: {
  taxonomyCodeId?: string;
  category: string;
  code: string;
  label: string;
  active?: boolean;
  actorUserId: string;
}) {
  const timestamp = now();
  const taxonomyCodeId = input.taxonomyCodeId?.trim() || buildId("taxonomy");
  const taxonomyCode: TaxonomyCode = {
    taxonomy_code_id: taxonomyCodeId,
    category: input.category.trim(),
    code: input.code.trim(),
    label: input.label.trim(),
    active: input.active ?? true,
    search_terms: buildSearchTerms([input.category, input.code, input.label]),
    created_at: timestamp,
    updated_at: timestamp,
    updated_by: input.actorUserId,
  };
  const db = getAdminFirestore();

  if (!db) {
    const existingIndex = MOCK_TAXONOMY_CODES.findIndex(
      (item) => item.taxonomy_code_id === taxonomyCodeId,
    );
    if (existingIndex >= 0) {
      taxonomyCode.created_at = MOCK_TAXONOMY_CODES[existingIndex].created_at;
      MOCK_TAXONOMY_CODES[existingIndex] = taxonomyCode;
    } else {
      MOCK_TAXONOMY_CODES.push(taxonomyCode);
    }
    return { taxonomyCode, isMock: true };
  }

  const docRef = db.collection(TAXONOMY_CODE_COLLECTION).doc(taxonomyCodeId);
  const existing = await docRef.get();
  if (existing.exists) {
    taxonomyCode.created_at = (existing.data() as TaxonomyCode).created_at;
  }
  await docRef.set(taxonomyCode);
  return { taxonomyCode, isMock: false };
}

export async function toggleTaxonomyCodeActive(input: {
  taxonomyCodeId: string;
  active: boolean;
  actorUserId: string;
}) {
  const db = getAdminFirestore();
  const timestamp = now();

  if (!db) {
    const target = MOCK_TAXONOMY_CODES.find(
      (item) => item.taxonomy_code_id === input.taxonomyCodeId,
    );
    if (!target) {
      return null;
    }
    target.active = input.active;
    target.updated_at = timestamp;
    target.updated_by = input.actorUserId;
    return { taxonomyCode: target, isMock: true };
  }

  await db.collection(TAXONOMY_CODE_COLLECTION).doc(input.taxonomyCodeId).update({
    active: input.active,
    updated_at: timestamp,
    updated_by: input.actorUserId,
  });
  return { isMock: false };
}
