import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CursorPanel from "@/components/dev/CursorPanel";

export const metadata: Metadata = {
  title: "Cursor control",
  robots: { index: false, follow: false },
};

/** The dev tools' Cursor trail drawer as a page; dev server only. */
export default function InternalCursorControlPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main className="mx-auto flex min-h-svh max-w-[480px] flex-col gap-8 bg-surface px-5 py-16 text-ink">
      <h1 className="text-28 leading-none tracking-[-0.015em]">Cursor control</h1>
      <CursorPanel />
    </main>
  );
}
