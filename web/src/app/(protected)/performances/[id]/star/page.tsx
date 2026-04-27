import Link from "next/link";
import { notFound } from "next/navigation";

import { StarForm } from "@/components/performance/star-form";
import { AccessDeniedView } from "@/components/layout/access-denied-view";
import { PageSection } from "@/components/layout/page-section";
import { requireUser } from "@/lib/auth/session";
import {
  savePerformanceStar,
  type SavePerformanceStarInput,
} from "@/lib/firestore/performance-star";
import { getPerformanceBundleById } from "@/lib/firestore/performances";

type PerformanceStarPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PerformanceStarPage({
  params,
}: PerformanceStarPageProps) {
  const user = await requireUser();
  const { id } = await params;
  const bundle = await getPerformanceBundleById(id, user.uid);

  if (!bundle) {
    notFound();
  }

  async function saveStarAction(input: SavePerformanceStarInput) {
    "use server";

    return savePerformanceStar(input);
  }

  return (
    <PageSection
      eyebrow="Structured STAR"
      title="STAR 구조화 입력"
      description="이 단계의 STAR는 AI 자동 생성이 아니라, 사용자가 직접 상황·과업·행동·결과를 구조화해 입력하는 흐름입니다."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="space-y-6">
          {bundle.canEdit ? (
            <StarForm
              performanceId={bundle.performance.performance_id}
              ownerUserId={bundle.performance.owner_user_id}
              initialValues={{
                situation: bundle.star?.situation ?? "",
                task: bundle.star?.task ?? "",
                action: bundle.star?.action ?? "",
                result: bundle.star?.result ?? "",
                competency_tags: bundle.star?.competency_tags ?? [],
                include_in_report_default:
                  bundle.star?.include_in_report_default ?? true,
              }}
              onSubmitAction={saveStarAction}
            />
          ) : (
            <AccessDeniedView
              title="현재 상태에서는 STAR를 수정할 수 없습니다."
              description="학생은 draft 또는 revision_requested 상태에서만 STAR를 수정할 수 있습니다."
            />
          )}
        </section>

        <aside className="space-y-4 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">입력 원칙</h2>
          <ul className="space-y-3 text-sm leading-6 text-[var(--muted)]">
            <li>STAR는 자동 생성하지 않고 사용자가 직접 작성합니다.</li>
            <li>`include_in_report_default` 필드는 반드시 저장됩니다.</li>
            <li>저장 시 `performance_id` 기준으로 새 버전 STAR 문서를 추가합니다.</li>
          </ul>
          <Link
            href={`/performances/${bundle.performance.performance_id}`}
            className="inline-flex rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-medium text-[var(--foreground)]"
          >
            성과 상세로 돌아가기
          </Link>
        </aside>
      </div>
    </PageSection>
  );
}
