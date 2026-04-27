export const COURSE_COLLECTION = "courses";
export const PARTNER_COMPANY_COLLECTION = "partner_companies";
export const TAXONOMY_CODE_COLLECTION = "taxonomy_codes";

export interface Course {
  course_id: string;
  course_code: string;
  course_name: string;
  department: string;
  active: boolean;
  search_terms: string[];
  created_at: string;
  updated_at: string;
  updated_by: string;
}

export interface PartnerCompany {
  company_id: string;
  company_name: string;
  industry: string;
  contact_name: string;
  active: boolean;
  search_terms: string[];
  created_at: string;
  updated_at: string;
  updated_by: string;
}

export interface TaxonomyCode {
  taxonomy_code_id: string;
  category: string;
  code: string;
  label: string;
  active: boolean;
  search_terms: string[];
  created_at: string;
  updated_at: string;
  updated_by: string;
}

export interface BaseDataSnapshot {
  courses: Course[];
  partnerCompanies: PartnerCompany[];
  taxonomyCodes: TaxonomyCode[];
  isMock: boolean;
}
