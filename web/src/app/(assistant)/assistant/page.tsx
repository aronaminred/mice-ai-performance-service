import { PageSection } from "@/components/layout/page-section";

const ASSISTANT_CARDS = [
  "검토 대기 성과 큐",
  "최근 승인/보완 요청 로그",
  "기준 정보 관리 바로가기",
];

export default function AssistantDashboardPage() {
  return (
    <PageSection
      eyebrow="Assistant Dashboard"
      title="조교 대시보드"
      description="조교는 검토 처리 속도가 중요하므로, 대기 건과 기준 정보 관리 진입점을 한 화면에 묶는 방향으로 시작합니다."
    >
      <div className="grid gap-4 md:grid-cols-3">
        {ASSISTANT_CARDS.map((card) => (
          <div
            key={card}
            className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-strong)] p-5"
          >
            <p className="font-medium text-[var(--foreground)]">{card}</p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              실제 심사 상태와 로그 연결 전의 자리 고정용 카드입니다.
            </p>
          </div>
        ))}
      </div>
    </PageSection>
  );
}
