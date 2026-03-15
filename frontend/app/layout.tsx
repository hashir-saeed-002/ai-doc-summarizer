import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Document Summarizer",
  description: "Upload a document and get an AI-generated summary.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head />
      <body className="min-h-screen antialiased bg-slate-950 text-slate-50">
        {children}
      </body>
    </html>
  );
}

