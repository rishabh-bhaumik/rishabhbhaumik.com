"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { EASE } from "@/lib/motion";
import CursorPanel from "./CursorPanel";

/*
 * Dev tools, on the dev server only (the root layout mounts this behind NODE_ENV): a round
 * button bottom right, across from Next's own indicator bottom left. It opens a menu that
 * rises from it (as the nav's settings drop from above); its one option, Cursor trail,
 * opens the cursor drawer on the right (components/dev/CursorPanel). The drawer leaves the
 * page usable, so the cursor can be tried while it's open; Escape or the close shuts it.
 */

const OPTIONS = [{ id: "cursor", label: "Cursor trail" }] as const;

export default function DevTools() {
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState<null | (typeof OPTIONS)[number]["id"]>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      setPanel(null);
    };
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setMenu(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <>
      <div
        ref={root}
        className="fixed bottom-5 right-5 z-[9990] flex flex-col items-end gap-2 [:root:not(:has([data-sheet-nav]))_&]:bottom-28"
      >
        <AnimatePresence>
          {menu && (
            <m.ul
              role="menu"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="flex flex-col rounded-[12px] border-[0.5px] border-rule bg-bg/90 p-1 backdrop-blur"
            >
              {OPTIONS.map((o) => (
                <li key={o.id} role="none">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setPanel(o.id);
                      setMenu(false);
                    }}
                    className="w-full rounded-[8px] px-3 py-2 text-left text-12 text-ink transition-colors hover:bg-surface"
                  >
                    {o.label}
                  </button>
                </li>
              ))}
            </m.ul>
          )}
        </AnimatePresence>
        <button
          type="button"
          aria-label="Dev tools"
          aria-haspopup="menu"
          aria-expanded={menu}
          onClick={() => setMenu((v) => !v)}
          className="flex size-10 items-center justify-center rounded-full border border-rule bg-bg text-ink shadow-[0_0_0_1px_rgba(0,0,0,0.4)] transition-colors hover:border-faint"
        >
          {/* sliders */}
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
            <circle cx="16" cy="6" r="2" />
            <circle cx="10" cy="12" r="2" />
            <circle cx="18" cy="18" r="2" />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {panel === "cursor" && (
          <m.aside
            role="dialog"
            aria-label="Cursor trail"
            data-lenis-prevent
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: EASE }}
            className="fixed inset-y-0 right-0 z-[9995] flex w-[380px] max-w-[100vw] flex-col overflow-y-auto border-l border-rule bg-surface px-5 pt-5 text-ink"
          >
            <div className="flex items-center justify-between pb-6">
              <h2 className="text-16">Cursor trail</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setPanel(null)}
                className="flex size-8 items-center justify-center rounded-full text-subtle transition-colors hover:bg-bg hover:text-ink"
              >
                <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <CursorPanel />
          </m.aside>
        )}
      </AnimatePresence>
    </>
  );
}
