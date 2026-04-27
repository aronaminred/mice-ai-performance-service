import { PageSection } from "@/components/layout/page-section";

const PROFESSOR_CARDS = [
  "지도 학생 제출 현황",
  "공유 리포트 접근 목록",
  "학생별 진행도 비교",
];

export default function ProfessorDashboardPage() {
  return (
    <PageSection
      eyebrow="Professor Dashboard"
      title="교수 대시보드"
      description="교수는 개별 입력보다 학생 현황 파악과 리포트 접근성이 중요하므로, 조회 중심 블록으로 시작합니다."
    >
      <div className="grid gap-4 md:grid-cols-3">
        {PROFESSOR_CARDS.map((card) => (
          <div
            key={card}
            className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5"
          >
            <p className="font-medium text-[var(--foreground)]">{card}</p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              이후 교수 전용 학생 상세 및 리포트 화면으로 연결됩니다.
            </p>
          </div>
        ))}
      </div>
    </PageSection>
  );
}
