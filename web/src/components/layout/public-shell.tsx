import type { ReactNode } from "react";

type PublicShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function PublicShell({ title, description, children }: PublicShellProps) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-[2rem] border border-[var(--border)] bg-[linear-gradient(145deg,#1f5c3b_0%,#153826_100%)] p-8 text-white shadow-xl sm:p-12">
          <div className="space-y-6">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-white/70">
              Career Performance Portal
            </p>
            <div className="space-y-4">
              <h1 className="max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
                역할 기반 성과 관리 구조를 먼저 고정합니다.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-white/78 sm:text-lg">
                학생은 제출과 수정 흐름에 집중하고, 조교와 교수는 검토와 조회 영역을 분리합니다.
                이번 단계는 실제 인증보다 라우트 구조와 레이아웃 경계를 우선합니다.
              </p>
            </div>
            <div className="grid gap-3 text-sm text-white/80 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-white/8 p-4">
                학생/조교/교수 분리
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/8 p-4">
                성과 엔티티 중심 화면
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/8 p-4">
                리포트 공유 정책 대응
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-8 shadow-lg sm:p-10">
          <div className="space-y-2">
            <h2 className="text-3xl font-semibold tracking-tight">{title}</h2>
            <p className="text-sm leading-6 text-[var(--muted)]">{description}</p>
          </div>
          <div className="mt-8">{children}</div>
        </section>
      </div>
    </div>
  );
}
