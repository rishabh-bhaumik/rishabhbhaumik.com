"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { m } from "framer-motion";
import "./anek.css";

/*
 * "A Typeface for All India": "Welcome, Emerging India!" in ten scripts, Anek Variable,
 * one line active (bigger, ink) at a time; hovering a line makes it the active one, and its
 * glyphs swell in weight and width under the pointer. Moved out of the horizontal Identity
 * page (IdentityHorizontal) so the vertical one can use it; it fills its parent's height.
 * Each Anek file is subset to its own line, so the text can't change without new fonts.
 */

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

const SCRIPTS = [
  { text: "வருக, வளர்ந்து வரும் இந்தியா!", lang: "ta", font: "Anek Tamil" },
  { text: "ಉದಯೋನ್ಮುಖ ಭಾರತಕ್ಕೆ ಸ್ವಾಗತ!", lang: "kn", font: "Anek Kannada" },
  { text: "સ્વાગત છે, ઉભરતા ભારત!", lang: "gu", font: "Anek Gujarati" },
  { text: "স্বাগতম, উদীয়মান ভারত!", lang: "bn", font: "Anek Bangla" },
  { text: "Welcome, Emerging India!", lang: "en", font: "Anek Latin" },
  { text: "उभरते भारत का स्वागत है!", lang: "hi", font: "Anek Devanagari" },
  { text: "ସ୍ୱାଗତ, ଉଦୀୟମାନ ଭାରତ!", lang: "or", font: "Anek Odia" },
  { text: "ਜੀ ਆਇਆਂ ਨੂੰ, ਉੱਭਰ ਰਹੇ ਭਾਰਤ!", lang: "pa", font: "Anek Gurmukhi" },
  { text: "സ്വാഗതം, വളർന്നുവരുന്ന ഇന്ത്യ!", lang: "ml", font: "Anek Malayalam" },
  { text: "అభివృద్ధి చెందుతున్న భారతదేశానికి స్వాగతం!", lang: "te", font: "Anek Telugu" },
] as const;

/** Split into grapheme clusters so Indic conjuncts stay intact per span. */
function toGraphemes(text: string): string[] {
  const Seg = (
    Intl as unknown as { Segmenter?: typeof Intl.Segmenter }
  ).Segmenter;
  if (Seg) {
    const seg = new Seg(undefined, { granularity: "grapheme" });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

// Variable-font axis targets (Anek: wght 100–800, wdth 75–125). Values are
// continuous with REST at the falloff edge, so glyphs far from the cursor sit
// exactly at the resting weight/width and only bulge as the pointer nears.
const REST = "'wght' 500, 'wdth' 100"; // resting / dimmed line
const RADIUS = 82; // px, linear proximity falloff (inikaj "Text Magnifier"-style)
const WGHT_REST = 500;
const WGHT_PEAK = 800;
const WDTH_REST = 100;
const WDTH_PEAK = 125;

/**
 * One multiscript line. Dimmed (20% opacity, medium/normal) at rest; on hover
 * it lights to 100% and each glyph's width + weight tracks the cursor —
 * thickest/widest under the pointer, tapering away (inikaj.com-style).
 */
/** Font-size + colour targets (per Figma 8341-5696): one line is always
 *  "active" (bigger, brighter), all others sit muted at half size. */
const SIZE_ACTIVE_PX = 32;
const SIZE_REST_PX = 16;
const COLOR_ACTIVE = "var(--color-ink)";
const COLOR_REST = "var(--color-muted)";
/** Custom spring for the swap (Figma: "smoother and more responsive, should
 *  not feel like there's a 'lag'"). Snappy stiffness, low mass. */
const SWAP_SPRING = { type: "spring" as const, stiffness: 380, damping: 32, mass: 0.9 };

/**
 * One typeface line inside the swap-composition. Its size / colour is driven
 * by `isActive` (owned by the parent). When active, per-glyph cursor-proximity
 * modulation runs on `pointermove`; when inactive, all spans reset to REST.
 */
function TypeLine({
  text,
  lang,
  font,
  isActive,
  onActivate,
}: {
  text: string;
  lang: string;
  font: string;
  isActive: boolean;
  onActivate: () => void;
}) {
  const pRef = useRef<HTMLParagraphElement>(null);
  const spansRef = useRef<(HTMLSpanElement | null)[]>([]);
  const centersRef = useRef<number[]>([]);
  // Pointer moves are batched to one paint per frame.
  const frameRef = useRef(0);
  const cursorRef = useRef(0);
  const activatedAt = useRef(0);

  const graphemes = useMemo(() => toGraphemes(text), [text]);

  const measure = useCallback(() => {
    const p = pRef.current;
    if (!p) return;
    const base = p.getBoundingClientRect().left;
    centersRef.current = spansRef.current.map((sp) => {
      if (!sp) return 0;
      const r = sp.getBoundingClientRect();
      return r.left + r.width / 2 - base;
    });
  }, []);

  const paint = useCallback((cursorX: number | null) => {
    spansRef.current.forEach((sp, i) => {
      if (!sp) return;
      if (cursorX == null) {
        sp.style.fontVariationSettings = REST;
        return;
      }
      const d = Math.abs(centersRef.current[i] - cursorX);
      const g = Math.max(0, 1 - d / RADIUS); // linear falloff: 1 at cursor → 0 past radius
      const wght = Math.round(WGHT_REST + g * (WGHT_PEAK - WGHT_REST));
      const wdth = Math.round(WDTH_REST + g * (WDTH_PEAK - WDTH_REST));
      sp.style.fontVariationSettings = `'wght' ${wght}, 'wdth' ${wdth}`;
    });
  }, []);

  // When a line loses its "active" role, reset every glyph back to REST so it
  // doesn't freeze mid-bulge from the last cursor position.
  useEffect(() => {
    if (!isActive) paint(null);
    else measure();
  }, [isActive, measure, paint]);
  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  return (
    <p
      ref={pRef}
      lang={lang}
      className="cursor-default text-center leading-[1.35] tracking-[-0.29px]"
      style={{
        fontFamily: `"${font}", sans-serif`,
        fontOpticalSizing: "auto",
        color: isActive ? COLOR_ACTIVE : COLOR_REST,
        transition: "color 0.35s ease",
      }}
      onPointerEnter={() => {
        onActivate();
        activatedAt.current = performance.now();
        measure();
      }}
      onPointerMove={(e) => {
        if (!isActive) return;
        cursorRef.current = e.clientX;
        if (frameRef.current) return;
        frameRef.current = requestAnimationFrame(() => {
          frameRef.current = 0;
          const p = pRef.current;
          if (!p) return;
          // While the layout FLIP spring is still resettling the line's width
          // (16→32 px, a few hundred ms after activation) the span centres
          // move, so re-measure then; after that the cached ones hold.
          if (performance.now() - activatedAt.current < 700) measure();
          paint(cursorRef.current - p.getBoundingClientRect().left);
        });
      }}
    >
      {graphemes.map((g, i) => (
        <span
          key={i}
          ref={(el) => {
            spansRef.current[i] = el;
          }}
          style={{
            display: "inline",
            whiteSpace: "pre",
            fontVariationSettings: REST,
            transition: `font-variation-settings 0.2s ${EASE_OUT}`,
          }}
        >
          {g}
        </span>
      ))}
    </p>
  );
}

/**
 * Ten scripts stacked centered. Exactly one is always "active" — bigger and
 * brighter, receiving cursor-proximity glyph modulation. Default active is
 * Latin (index 4). Hovering another line makes IT the new active; the
 * previously-active line springs back to muted size / colour, and the whole
 * composition breathes via Framer Motion `layout` FLIP.
 */
export default function VariableWidthType() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [active, setActive] = useState<string>("en"); // Figma: Latin is default

  // Per-glyph spans lose inter-cluster kerning and can run wider than the
  // shell at the 32 px active size; the active line drives overflow, so
  // re-measure whenever the active line changes.
  useEffect(() => {
    const el = wrapRef.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    const fit = () => {
      let natural = 0;
      el.querySelectorAll("p").forEach((p) => {
        natural = Math.max(natural, p.scrollWidth);
      });
      const avail = el.clientWidth;
      setScale(natural > avail + 1 ? avail / natural : 1);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    (document as unknown as { fonts?: { ready?: Promise<unknown> } }).fonts?.ready?.then(
      fit,
    );
    return () => ro.disconnect();
  }, [active]);

  return (
    <div
      ref={wrapRef}
      className="flex h-full w-full flex-col items-center justify-around"
      style={{
        transform: scale < 1 ? `scale(${scale})` : undefined,
        transformOrigin: "center",
      }}
    >
      {SCRIPTS.map((script) => {
        const isActive = script.lang === active;
        return (
          <div key={script.lang} className="w-full">
            <m.div
              layout
              transition={SWAP_SPRING}
              style={{
                fontSize: isActive ? SIZE_ACTIVE_PX : SIZE_REST_PX,
                width: "100%",
              }}
            >
              <TypeLine
                text={script.text}
                lang={script.lang}
                font={script.font}
                isActive={isActive}
                onActivate={() => setActive(script.lang)}
              />
            </m.div>
          </div>
        );
      })}
    </div>
  );
}

