"use client";

import MediaCarousel, { type Slide } from "../MediaCarousel";
import type { Media } from "../project/GrowMedia";
import { BIMA_NETRA_2 as P } from "@/data/bima-netra-2";
import NetraSplash from "./NetraSplash";
import NetraThesis from "./NetraThesis";
import NetraQuoteModal from "./NetraQuoteModal";
import NetraWhiteboard from "./NetraWhiteboard";
import NetraRoutes from "./NetraRoutes";
import NetraResearch from "./NetraResearch";
import NetraMobileFlow from "./NetraMobileFlow";

/*
 * BimaNetra's Overview on home's card: every frame on /netra, in page order, as a media
 * carousel, each with its caption. The live scenes play here as they do on the page
 * (outside GrowMedia they're at full size); frames still waiting for a file, and any the
 * page hides, are left out. Loaded only when Overview is pressed.
 */

type Frame = Media & { readonly scene?: string; readonly hidden?: boolean };

function scene(m: Frame, key: string) {
  const label = m.alt ?? m.label;
  switch (m.scene) {
    case "splash":
      return <NetraSplash label={label} />;
    case "thesis":
      return <NetraThesis label={label} thesis={!m.caption} />;
    case "quote":
      return <NetraQuoteModal label={label} />;
    case "mobile":
      return <NetraMobileFlow label={label} />;
    case "research":
      return <NetraResearch label={label} />;
    case "routes":
      return <NetraRoutes label={label} />;
    case "whiteboard":
      return <NetraWhiteboard label={label} />;
  }
  if (!m.src) return null;
  // eslint-disable-next-line @next/next/no-img-element -- a still, shown at the slot's size
  return <img key={key} src={m.src} alt={label} className="absolute inset-0 size-full object-cover" />;
}

const FRAMES: Frame[] = [
  { ...P.splash, scene: "splash" },
  { ...P.context.media, scene: "thesis" },
  P.brief.media,
  ...P.thesis,
  ...P.execution.media,
  ...P.gallery,
];

const SLIDES: Slide[] = FRAMES.filter((m) => !m.hidden && (m.scene || m.src)).map((m, i) => ({
  id: `netra-${i}`,
  label: m.label,
  caption: m.caption,
  ratio: "1200 / 675",
  render: () => (
    <div className="relative aspect-[1200/675] w-full overflow-hidden bg-surface">{scene(m, `netra-${i}`)}</div>
  ),
}));

export default function NetraOverview({ onClose }: { onClose: () => void }) {
  return <MediaCarousel slides={SLIDES} onClose={onClose} label="BimaNetra: the work" />;
}
