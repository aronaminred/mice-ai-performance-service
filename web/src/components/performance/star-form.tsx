"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import type { SavePerformanceStarInput } from "@/lib/firestore/performance-star";

const starFormSchema = z.object({
  situation: z.string().trim().min(10, "상황은 10자 이상 입력해주세요."),
  task: z.string().trim().min(10, "과업은 10자 이상 입력해주세요."),
  action: z.string().trim().min(10, "행동은 10자 이상 입력해주세요."),
  result: z.string().trim().min(10, "결과는 10자 이상 입력해주세요."),
  competency_tags_text: z.string().trim(),
  include_in_report_default: z.boolean(),
});

type StarFormValues = z.infer<typeof starFormSchema>;

type StarFormProps = {
  performanceId: string;
  ownerUserId: string;
  initialValues: {
    situation: string;
    task: string;
    action: string;
    result: string;
    competency_tags: string[];
    include_in_report_default: boolean;
  };
  onSubmitAction: (input: SavePerformanceStarInput) => Promise<{
    star: {
      star_id: string;
    };
    isMock: boolean;
  }>;
};

export function StarForm({
  performanceId,
  ownerUserId,
  initialValues,
  onSubmitAction,
}: StarFormProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<StarFormValues>({
    resolver: zodResolver(starFormSchema),
    defaultValues: {
      situation: initialValues.situation,
      task: initialValues.task,
      action: initialValues.action,
      result: initialValues.result,
      competency_tags_text: initialValues.competency_tags.join(", "),
      include_in_report_default: initialValues.include_in_report_default,
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const submit = handleSubmit((values) => {
    setFeedback(null);

    const competencyTags = values.competency_tags_text
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    startTransition(async () => {
      const result = await onSubmitAction({
        performance_id: performanceId,
        owner_user_id: ownerUserId,
        actor_user_id: ownerUserId,
        situation: values.situation.trim(),
        task: values.task.trim(),
        action: values.action.trim(),
        result: values.result.trim(),
        competency_tags: competencyTags,
        include_in_report_default: values.include_in_report_default,
      });

      setFeedback(
        result.isMock
          ? "Mock 저장으로 처리했습니다. Firebase 연결 후 실제 Firestore 저장으로 전환됩니다."
          : "STAR 구조화 입력을 저장했습니다.",
      );

      router.push(`/performances/${performanceId}`);
      router.refresh();
    });
  });

  return (
    <form onSubmit={submit} className="space-y-5 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-sm">
      <div className="space-y-2">
        <label htmlFor="situation" className="text-sm font-medium text-[var(--foreground)]">
          Situation
        </label>
        <textarea
          id="situation"
          rows={4}
          {...register("situation")}
          className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
          placeholder="어떤 상황에서 이 성과가 발생했는지 구조적으로 입력합니다."
        />
        {errors.situation ? <p className="text-sm text-[var(--danger)]">{errors.situation.message}</p> : null}
      </div>

      <div className="space-y-2">
        <label htmlFor="task" className="text-sm font-medium text-[var(--foreground)]">
          Task
        </label>
        <textarea
          id="task"
          rows={4}
          {...register("task")}
          className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
          placeholder="내가 맡았던 과업과 책임을 구체적으로 적습니다."
        />
        {errors.task ? <p className="text-sm text-[var(--danger)]">{errors.task.message}</p> : null}
      </div>

      <div className="space-y-2">
        <label htmlFor="action" className="text-sm font-medium text-[var(--foreground)]">
          Action
        </label>
        <textarea
          id="action"
          rows={5}
          {...register("action")}
          className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
          placeholder="AI 자동 생성 없이, 사용자가 직접 수행한 행동과 선택을 작성합니다."
        />
        {errors.action ? <p className="text-sm text-[var(--danger)]">{errors.action.message}</p> : null}
      </div>

      <div className="space-y-2">
        <label htmlFor="result" className="text-sm font-medium text-[var(--foreground)]">
          Result
        </label>
        <textarea
          id="result"
          rows={4}
          {...register("result")}
          className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
          placeholder="결과와 성과를 수치나 변화 중심으로 적습니다."
        />
        {errors.result ? <p className="text-sm text-[var(--danger)]">{errors.result.message}</p> : null}
      </div>

      <div className="space-y-2">
        <label htmlFor="competency_tags_text" className="text-sm font-medium text-[var(--foreground)]">
          competency_tags
        </label>
        <input
          id="competency_tags_text"
          {...register("competency_tags_text")}
          className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none"
          placeholder="기획, 협업, 문서화 형태로 쉼표로 구분"
        />
        <p className="text-xs leading-5 text-[var(--muted)]">
          태그는 쉼표로 구분합니다. 예: 기획, 실행, 분석
        </p>
      </div>

      <label className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[#f7faf4] px-4 py-3">
        <input
          type="checkbox"
          {...register("include_in_report_default")}
          className="mt-1 h-4 w-4 rounded border-[var(--border)]"
        />
        <span>
          <span className="block text-sm font-medium text-[var(--foreground)]">
            리포트 포함 기본값
          </span>
          <span className="block text-xs leading-5 text-[var(--muted)]">
            이후 리포트 생성 시 이 STAR를 기본 포함 대상으로 취급합니다.
          </span>
        </span>
      </label>

      {feedback ? (
        <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent)]">
          {feedback}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending || isSubmitting}
        className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
      >
        {isPending || isSubmitting ? "저장 중..." : "STAR 저장"}
      </button>
    </form>
  );
}
