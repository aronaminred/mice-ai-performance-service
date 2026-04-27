import type { ReactNode } from "react";

import { AccessDeniedView } from "@/components/layout/access-denied-view";
import { AppShell } from "@/components/layout/app-shell";
import { hasAllowedRole } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";

const PROFESSOR_NAVIGATION = [
  {
    href: "/professor",
    label: "교수 대시보드",
    description: "지도 학생/리포트 개요",
  },
  {
    href: "/professor/students",
    label: "학생 조회",
    description: "지도 학생 성과 목록과 상태 조회",
  },
];

export default async function ProfessorLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  return (
    <AppShell title="교수 조회 영역" user={user} navigation={PROFESSOR_NAVIGATION}>
      {hasAllowedRole(user.role, ["professor"]) ? (
        children
      ) : (
        <AccessDeniedView description="교수 또는 관리자만 교수 전용 학생 조회 영역에 접근할 수 있습니다." />
      )}
    </AppShell>
  );
}
