"use client";

import { useState, type ReactNode } from "react";
import MediaCarousel, { type Slide } from "@/components/MediaCarousel";
import CheckoutFlow from "./CheckoutFlow";
import FormDemo from "./FormDemo";
import TokenRamps from "./TokenRamps";
import TypeSpecimen from "./TypeSpecimen";
import { BlankFrame, BrandingFrame, CoverFrame, QuotePhoneFrame } from "./frames";
import { FootShade, LIGHT } from "./ui";

/**
 * Every media container on /draft, in page order. `id` matches the container's
 * `media(id)`; `render` draws a live copy for the lightbox, filling the slot's width.
 */
const SLIDES: Slide[] = [
  { id: "cover", label: "Cover", ratio: "1512 / 850", render: () => <CoverFrame /> },
  { id: "ramps", label: "003. Design Systems", ratio: "1464 / 823.5", render: () => <TokenRamps /> },
  { id: "type", label: "004. Typography", ratio: "720 / 405", render: () => <TypeSpecimen /> },
  { id: "branding", label: "005. Branding", ratio: "696 / 392", render: () => <BrandingFrame /> },
  { id: "quote", label: "006. Quote Generation", ratio: "1400 / 810", render: () => <QuotePhoneFrame fluid /> },
  {
    id: "forms-1",
    label: "006.1",
    ratio: "16 / 9",
    render: () => (
      <div {...LIGHT} className="relative aspect-video w-full overflow-hidden bg-white">
        <FormDemo />
        <FootShade />
      </div>
    ),
  },
  { id: "forms-2", label: "006.2", ratio: "16 / 9", render: () => <BlankFrame id="forms-2" ratio="16 / 9" /> },
  { id: "forms-3", label: "006.3", ratio: "16 / 9", render: () => <BlankFrame id="forms-3" ratio="16 / 9" /> },
  { id: "flow", label: "007. Immediate Purchase", ratio: "960.3027 / 331.252", render: () => <CheckoutFlow /> },
  ...[1, 2, 3, 4].map((n) => ({
    id: `flows-${n}`,
    label: `007.${n}`,
    ratio: "1464 / 850",
    render: () => <BlankFrame id={`flows-${n}`} ratio="1464 / 850" />,
  })),
];

/**
 * Wraps the page: clicking a media container (or Enter / Space on it) opens the media
 * carousel (components/MediaCarousel) of only the media, at that one.
 */
export default function MediaLightbox({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  const show = (el: HTMLElement) => {
    const index = SLIDES.findIndex((s) => s.id === el.dataset.media);
    if (index >= 0) setOpen(index);
  };
  return (
    <div
      className="contents"
      onClick={(e) => {
        const t = e.target as HTMLElement;
        if (t.closest("[data-lightbox]")) return;
        const el = t.closest<HTMLElement>("[data-media]");
        if (el) show(el);
      }}
      onKeyDown={(e) => {
        const t = e.target as HTMLElement;
        if ((e.key === "Enter" || e.key === " ") && t.dataset.media && !t.closest("[data-lightbox]")) {
          e.preventDefault();
          show(t);
        }
      }}
    >
      {children}
      {open !== null && <MediaCarousel slides={SLIDES} start={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
