"use client";

import { useEffect } from "react";

type ReportPrintButtonProps = {
  autoPrint?: boolean;
  label?: string;
};

export function ReportPrintButton({ autoPrint = false, label = "Download PDF" }: ReportPrintButtonProps) {
  useEffect(() => {
    if (autoPrint) {
      const timer = window.setTimeout(() => window.print(), 150);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [autoPrint]);

  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white"
    >
      {label}
    </button>
  );
}
