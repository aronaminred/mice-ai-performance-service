import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/auth/session";

const PROTECTED_NAVIGATION = [
  {
    href: "/dashboard",
    label: "대시보드",
    description: "역할별 진입점과 주요 작업 현황",
  },
  {
    href: "/performances",
    label: "성과 관리",
    description: "성과 엔티티 목록과 제출 흐름 자리",
  },
  {
    href: "/reports",
    label: "리포트",
    description: "공유 옵션과 마스킹 정책을 담을 리포트 영역",
  },
];

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  return (
    <AppShell title="공통 보호 영역" user={user} navigation={PROTECTED_NAVIGATION}>
      {children}
    </AppShell>
  );
}
