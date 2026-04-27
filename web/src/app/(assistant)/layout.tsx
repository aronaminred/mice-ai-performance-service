import type { ReactNode } from "react";

import { AccessDeniedView } from "@/components/layout/access-denied-view";
import { AppShell } from "@/components/layout/app-shell";
import { hasAllowedRole } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";

const ASSISTANT_NAVIGATION = [
  {
    href: "/assistant",
    label: "조교 대시보드",
    description: "검토 업무의 시작 화면",
  },
  {
    href: "/assistant/reviews",
    label: "검토 목록",
    description: "제출 성과 검토와 상태 변경",
  },
  {
    href: "/assistant/base",
    label: "기준 정보",
    description: "과정, 기업, 코드 관리 영역",
  },
];

export default async function AssistantLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  return (
    <AppShell title="조교 관리 영역" user={user} navigation={ASSISTANT_NAVIGATION}>
      {hasAllowedRole(user.role, ["assistant"]) ? (
        children
      ) : (
        <AccessDeniedView description="조교 또는 관리자만 조교 전용 검토/기준 정보 영역에 접근할 수 있습니다." />
      )}
    </AppShell>
  );
}
