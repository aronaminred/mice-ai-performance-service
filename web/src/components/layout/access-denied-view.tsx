type AccessDeniedViewProps = {
  title?: string;
  description?: string;
};

export function AccessDeniedView({
  title = "이 영역에 접근할 수 없습니다.",
  description = "현재 로그인한 역할에 허용되지 않은 경로입니다. 역할을 전환하거나 허용된 메뉴로 이동하세요.",
}: AccessDeniedViewProps) {
  return (
    <div className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] p-8 shadow-sm">
      <div className="space-y-3">
        <div className="inline-flex rounded-full bg-[#fbe3de] px-3 py-1 text-xs font-semibold text-[var(--danger)]">
          Access denied
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">{title}</h2>
        <p className="max-w-2xl text-sm leading-6 text-[var(--muted)]">{description}</p>
      </div>
    </div>
  );
}
