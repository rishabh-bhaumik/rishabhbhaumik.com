"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m } from "framer-motion";
import { getLenis } from "@/components/SmoothScroll";
import { EASE } from "@/lib/motion";

export type Slide = {
  id: string;
  label: string;
  /** A line under the media, when it has one. */
  caption?: string;
  /** CSS aspect ratio, "w / h". */
  ratio: string;
  /** Draws the media, filling the slot's width. */
  render: () => ReactNode;
};

const noop = () => () => {};

/**
 * A full-screen carousel of media (/draft's lightbox, and the Overview on home's cards):
 * one slide at a time, its caption (or label) and count under it, chevrons 16px in from
 * either side (and the arrow keys) stepping through, wrapping round; the close top right,
 * Escape or a click on the backdrop shuts it, and focus goes back to what opened it.
 */
export default function MediaCarousel({
  slides,
  start = 0,
  onClose,
  label = "Media",
}: {
  slides: Slide[];
  start?: number;
  onClose: () => void;
  label?: string;
}) {
  const [at, setAt] = useState({ index: start, dir: 1 });
  const [open, setOpen] = useState(true);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  const step = useCallback(
    (d: number) => setAt((o) => ({ index: (o.index + d + slides.length) % slides.length, dir: d })),
    [slides.length],
  );
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    opener.current = document.activeElement as HTMLElement | null;
    const lenis = getLenis();
    lenis?.stop();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = overflow;
      lenis?.start();
      opener.current?.focus({ preventScroll: true });
    };
  }, [close, step]);

  const slide = slides[at.index];
  if (!mounted || !slide) return null;

  return createPortal(
    <AnimatePresence onExitComplete={onClose}>
      {open && (
        <m.div
          key="carousel"
          data-lightbox
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          {/* The slot: as wide as the screen allows (clear of the chevrons from sm up)
              and short enough to leave room for the line under it. */}
          <div
            className="relative w-[min(calc(100vw-32px),calc((100svh-160px)*var(--r)))] sm:w-[min(calc(100vw-144px),calc((100svh-160px)*var(--r)))]"
            style={{ aspectRatio: slide.ratio, ["--r" as string]: slide.ratio.replace(" / ", "/") }}
          >
            <AnimatePresence initial={false} custom={at.dir}>
              <m.div
                key={slide.id}
                custom={at.dir}
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * 48 }),
                  center: { opacity: 1, x: 0 },
                  exit: (d: number) => ({ opacity: 0, x: -d * 48 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: EASE }}
                className="absolute inset-0 [&>*]:!max-w-none [&>*]:!w-full"
              >
                {slide.render()}
              </m.div>
            </AnimatePresence>
          </div>

          <p
            aria-live="polite"
            className="pointer-events-none absolute inset-x-4 bottom-6 text-center text-12 tabular-nums text-white/60"
          >
            {slide.caption ?? slide.label} · {at.index + 1} / {slides.length}
          </p>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous"
                onClick={() => step(-1)}
                className="absolute left-4 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <Chevron dir="left" />
              </button>
              <button
                type="button"
                aria-label="Next"
                onClick={() => step(1)}
                className="absolute right-4 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <Chevron dir="right" />
              </button>
            </>
          )}
          <button
            ref={closeBtn}
            type="button"
            aria-label="Close"
            onClick={close}
            className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={dir === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}
