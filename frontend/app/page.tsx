"use client";

import { useState } from "react";
import { FileUpload } from "@/components/FileUpload";
import { SummaryResult } from "@/components/SummaryResult";

type SummaryResponse = {
  summary: string;
  word_count: number;
  summary_length: number;
};

type SummaryStyle = "bullet_points" | "executive_summary" | "detailed";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SummaryResponse | null>(null);
  const [style, setStyle] = useState<SummaryStyle>("executive_summary");

  const handleUpload = async (file: File, selectedStyle: SummaryStyle) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("style", selectedStyle);

    try {
      const response = await fetch(`${API_BASE_URL}/api/summarize`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const message =
          body?.detail ||
          `Request failed with status ${response.status}. Please try again.`;
        throw new Error(message);
      }

      const data = (await response.json()) as SummaryResponse;
      setResult(data);
    } catch (err: any) {
      setError(err.message ?? "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 px-4 py-10">
      <div className="w-full max-w-3xl">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            AI Document Summarizer
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
            Summarize documents with local AI
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Upload a PDF or text file, pick a summary style, and generate a
            concise summary powered by your local Ollama model.
          </p>
        </header>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-5 shadow-xl shadow-emerald-900/10">
          <FileUpload
            onUpload={handleUpload}
            isLoading={isLoading}
            style={style}
            onStyleChange={setStyle}
          />

          {isLoading && (
            <p className="mt-4 text-sm text-slate-300">
              Summarizing your document, this may take a few seconds...
            </p>
          )}

          {error && (
            <p className="mt-4 text-sm text-rose-400">
              {error}
            </p>
          )}

          {result && (
            <SummaryResult
              summary={result.summary}
              wordCount={result.word_count}
              summaryLength={result.summary_length}
            />
          )}
        </section>

        <footer className="mt-6 text-center text-xs text-slate-500">
          Backend API:{" "}
          <code className="rounded bg-slate-900 px-2 py-0.5 text-[0.7rem] text-slate-300">
            {API_BASE_URL}/api/summarize
          </code>
        </footer>
      </div>
    </main>
  );
}

