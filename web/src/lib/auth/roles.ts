import type { AppRole } from "@/types/auth";

export const ROLE_LABELS: Record<AppRole, string> = {
  student: "Student",
  assistant: "Assistant",
  professor: "Professor",
  admin: "Admin",
};

export function isAppRole(value: string | undefined): value is AppRole {
  return (
    value === "student" ||
    value === "assistant" ||
    value === "professor" ||
    value === "admin"
  );
}

export function getRoleLabel(role: AppRole) {
  return ROLE_LABELS[role];
}

export function getRoleHomePath(role: AppRole) {
  switch (role) {
    case "assistant":
      return "/assistant";
    case "professor":
      return "/professor";
    default:
      return "/dashboard";
  }
}

export function hasAllowedRole(role: AppRole, allowedRoles: AppRole[]) {
  return role === "admin" || allowedRoles.includes(role);
}
