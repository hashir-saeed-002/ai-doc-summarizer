"use client";

import React, { useCallback, useState } from "react";

type SummaryStyle = "bullet_points" | "executive_summary" | "detailed";

type FileUploadProps = {
  onUpload: (file: File, style: SummaryStyle) => Promise<void>;
  isLoading: boolean;
  style: SummaryStyle;
  onStyleChange: (style: SummaryStyle) => void;
};

export const FileUpload: React.FC<FileUploadProps> = ({
  onUpload,
  isLoading,
  style,
  onStyleChange,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file) return;

      const allowedTypes = ["application/pdf", "text/plain"];

      if (!allowedTypes.includes(file.type)) {
        setError("Unsupported file type. Please upload a PDF or TXT file.");
        return;
      }

      setError(null);
      await onUpload(file, style);
    },
    [onUpload, style]
  );

  const onChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await handleFile(file);
  };

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(true);
  };

  const onDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
  };

  const onDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);

    const file = event.dataTransfer.files?.[0];
    if (!file) return;
    await handleFile(file);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
            Summary style
          </p>
          <p className="text-xs text-slate-400">
            Choose how you want the summary to be structured.
          </p>
        </div>
        <div className="inline-flex gap-1 rounded-full bg-slate-900/80 p-1">
          <button
            type="button"
            onClick={() => onStyleChange("executive_summary")}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              style === "executive_summary"
                ? "bg-emerald-500 text-emerald-950"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            Executive
          </button>
          <button
            type="button"
            onClick={() => onStyleChange("bullet_points")}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              style === "bullet_points"
                ? "bg-emerald-500 text-emerald-950"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            Bullet points
          </button>
          <button
            type="button"
            onClick={() => onStyleChange("detailed")}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              style === "detailed"
                ? "bg-emerald-500 text-emerald-950"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            Detailed
          </button>
        </div>
      </div>

      <div
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 transition ${
          dragActive
            ? "border-emerald-400 bg-emerald-950/20"
            : "border-slate-700 bg-slate-900/40"
        }`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <p className="mb-2 text-sm font-medium text-slate-200">
          Drag and drop a PDF or TXT file
        </p>
        <p className="mb-4 text-xs text-slate-400">Maximum size 5 MB</p>
        <label className="inline-flex cursor-pointer items-center rounded-full bg-emerald-500 px-4 py-1.5 text-sm font-semibold text-emerald-950 shadow hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
          <span>{isLoading ? "Uploading..." : "Browse files"}</span>
          <input
            type="file"
            accept=".pdf,.txt"
            className="hidden"
            onChange={onChange}
            disabled={isLoading}
          />
        </label>
      </div>
      {error && <p className="text-sm text-rose-400">{error}</p>}
    </div>
  );
};

