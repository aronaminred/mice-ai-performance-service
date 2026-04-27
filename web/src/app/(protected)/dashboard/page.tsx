import { PageSection } from "@/components/layout/page-section";
import { getRoleLabel } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";

const DASHBOARD_CONTENT = {
  student: {
    title: "학생 대시보드",
    description: "제출 예정 성과, 최근 수정 상태, 리포트 생성 진입점을 모으는 학생 중심 시작 화면입니다.",
    items: ["초안 성과 이어서 작성", "보완 요청 건 확인", "공유 리포트 상태 점검"],
  },
  assistant: {
    title: "조교 대시보드",
    description: "검토 대기 목록, 기준 정보 관리, 학생 제출 현황을 빠르게 넘겨보는 조교용 시작 화면입니다.",
    items: ["검토 대기 성과 확인", "기준 정보 최신화", "학생별 제출 편차 확인"],
  },
  professor: {
    title: "교수 대시보드",
    description: "지도 학생 현황과 리포트 접근성을 우선 배치하는 교수용 시작 화면입니다.",
    items: ["지도 학생 성과 개요", "공유된 리포트 검토", "학생별 진행률 비교"],
  },
  admin: {
    title: "관리자 대시보드",
    description: "역할 구조와 데이터 접근 정책을 통합 점검하는 관리자 관점의 임시 대시보드입니다.",
    items: ["전체 라우트 점검", "권한 흐름 검증", "운영 정책 검토"],
  },
} as const;

export default async function DashboardPage() {
  const user = await requireUser();
  const content = DASHBOARD_CONTENT[user.role];

  return (
    <PageSection
      eyebrow={`${getRoleLabel(user.role)} Workspace`}
      title={content.title}
      description={content.description}
    >
      <div className="grid gap-4 md:grid-cols-3">
        {content.items.map((item) => (
          <article
            key={item}
            className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-[var(--foreground)]">{item}</p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              실제 데이터 연결 전까지는 역할별 액션 포인트 위치만 먼저 고정합니다.
            </p>
          </article>
        ))}
      </div>
    </PageSection>
  );
}
