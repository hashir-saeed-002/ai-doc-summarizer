import React from "react";

type SummaryResultProps = {
  summary: string;
  wordCount: number;
  summaryLength: number;
};

export const SummaryResult: React.FC<SummaryResultProps> = ({
  summary,
  wordCount,
  summaryLength,
}) => {
  const handleDownload = () => {
    const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "summary.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-6 space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Summary
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Generated using your local Ollama model.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-emerald-950 shadow hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          Download summary
        </button>
      </div>

      <div className="rounded-xl bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-100">
        {summary}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-slate-300">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="font-medium">Document words:</span>
          <span className="tabular-nums text-slate-100">{wordCount}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
          <span className="font-medium">Summary words:</span>
          <span className="tabular-nums text-slate-100">{summaryLength}</span>
        </div>
      </div>
    </div>
  );
};

