import { PageSection } from "@/components/layout/page-section";

export default function ProfessorStudentsPage() {
  return (
    <PageSection
      eyebrow="Professor Students"
      title="지도 학생 조회"
      description="교수 전용 학생 목록 자리입니다. 이후 지도 학생 필터, 성과 요약, 리포트 접근 액션을 연결합니다."
    >
      <div className="rounded-[1.75rem] border border-dashed border-[var(--border)] bg-[var(--surface-strong)] p-8 text-sm leading-6 text-[var(--muted)]">
        학생별 성과 진행률, 최신 제출 상태, 공유된 리포트 링크를 모아보는 리스트 화면이 들어옵니다.
      </div>
    </PageSection>
  );
}
