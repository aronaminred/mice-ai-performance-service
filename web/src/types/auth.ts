export const APP_ROLES = ["student", "assistant", "professor", "admin"] as const;

export type AppRole = (typeof APP_ROLES)[number];

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  role: AppRole;
}

export interface UserDocument {
  user_id: string;
  role: AppRole;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  track?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  last_login_at?: string;
}
