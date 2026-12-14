"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { BAYER } from "@/lib/netrabot/bayer";
import { useGrow } from "../project/GrowMedia";
import { LoopBar } from "../draft/ui";
import {
  AREA_PER_STAR,
  BIRTH,
  DEATH,
  EXPAND,
  FPS,
  PEAK,
  TWINKLE,
  lifetime,
} from "../home/SheetGutters";

/*
 * The brand half's opening frame: the rebrand in one quiet loop on the page colour (black
 * in dark, the warm off-white in light), seen through: the gutters' starfield carries on
 * across it (Stars), under a pane of glass (Figma
 * 8939:30682): black at 10%, the same all through. Stars and glass
 * fade out toward the frame's edges, so no crop shows; the logo on top. As the combination mark
 * it is drawn in flickering ASCII characters (asciiTiles), as the old ASCII field spelt it;
 * it fills in solid as it closes to the logomark and goes back to characters as it opens. The old navy
 * combination mark rises into view from behind a mask; it closes to the logomark, the
 * wordmark sliding back behind the mark as on /netra's opening (NetraSplash's Logo: a clip
 * from the right, re-centring and resizing on one in-out curve). Then the one real moment:
 * the mark turns from the old navy to the new violet through a Bayer dither that travels
 * up its slant, bottom left to top right, a lighter violet running just ahead of it. It
 * opens into the violet combination mark (the close, played backwards), holds, and sinks
 * back behind the mask. The logo is BimaKavach's own SVG (as on bimakavach.com); the "BK"
 * and arc are cut out of the mark, so they show the page colour.
 *
 * Like Netra's quote modal it runs on one clock, starting once the frame is on screen and
 * fully grown, with /draft's loop bar along its foot; leaving the screen resets it. Reduced
 * motion: the new combination mark, as one still.
 */

const FW = 1200;
const FH = 675;
const OLD = "#0e2b72"; // the old brand's navy
const NEW = "#4100cf"; // BimaKavach's violet
const EDGE = "#8f6bff"; // the lighter violet at the dither's leading edge

// ---- The script (ms from the start of a loop) -----------------------------------------
const T = {
  rise: [300, 1700], // the old combination mark rises in, slow and soft
  close: [1900, 3500], // and closes to the logomark
  turn: [3200, 5100], // the dither: navy to violet, as soon as the beam has gone
  lap: [4450, 6200], // the beam, back in the turn's second half, slowly once round the mark
  open: [6200, 7800], // it opens into the new combination mark the moment the lap ends
  sink: [8000, 9400], // and sinks back behind the mask (the rise, mirrored)
} as const;
/** The stretch the frame loops: from the old combination mark starting to close to the new one finished opening (the rise and sink are kept for a longer cut). */
export const MARK_SPAN = [T.close[0], T.open[1]] as const;

/** The rise: a long, silky quint out (fast for a moment, then a long glide into place). */
const easeOut = (x: number) => 1 - (1 - x) ** 5;
/** The sink: the rise played backwards. */
const easeIn = (x: number) => x ** 5;
/** The curtain's ease on /netra (0.76, 0, 0.24, 1), near enough: slow off, fast through, slow in. */
const easeInOut = (x: number) =>
  x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2;
/** The dither's own pace: gentler at the ends than the logo's moves. */
const easeSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, [a, b]: readonly [number, number]) =>
  clamp((t - a) / (b - a));

/** The logo's viewBox (179 × 20) and where things sit in it. */
const VB_W = 179;
const VB_H = 20;
const MARK_RIGHT = 19.12; // the mark's right edge; the wordmark slides out from behind it
/** The combination mark 120 tall (its box; 1074 wide); the logomark 223.5 wide (its 260 × 240 frame). */
const COMBO_SCALE = 120 / VB_H;
const MARK_SCALE = 223.5 / 19.04;

/** The dither, drawn over the mark's box (19.12 × 20 units): cells, steps, and its soft edge. */
const COLS = 80;
const ROWS = 84;
const STEPS = 48;
/** The mark's parallelogram (logo units): bottom edge y, height, left x at the bottom, width, and its lean. */
const MARK_BOX = {
  bottom: 18.04,
  height: 16.22,
  left: 0.08,
  width: 16.31,
  shear: 2.72,
} as const;
const SOFT = 0.5; // the width of the travelling edge, as a share of the sweep
/** The turn's arrival (0..1) at a point, a across from the left and b up from the bottom. */
const sweepAt = (a: number, b: number) =>
  clamp(0.4 * Math.max(a, b) + 0.6 * Math.min(a, b));
const LEAD = 0.14; // how far the lighter violet runs ahead

/** The frame's soft edge: full in the middle, fading to nothing over the outer 18% / 22%. */
const FEATHER_MASK =
  "linear-gradient(to right, transparent, #000 18%, #000 82%, transparent), linear-gradient(to bottom, transparent, #000 22%, #000 78%, transparent)";
const FEATHER = {
  maskImage: FEATHER_MASK,
  WebkitMaskImage: FEATHER_MASK,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
} as const;

/**
 * The ASCII texture over the whole logo, after the old ASCII field (the logo spelt out in
 * small characters): a tile of random characters in a small monospace, cut to two levels
 * (a pixel is a character's or it isn't), a few tiles cycled at `fps` so the characters
 * flicker. Drawn in stage px, so it stays the same size while the logo grows and shrinks.
 */
const ASCII = {
  size: 240,
  cw: 8,
  ch: 10,
  font: 7,
  tiles: 6,
  fps: 10,
  blank: 0.3,
} as const;
/**
 * The character set (the designer's own, multilingual): Latin marks plus a letter from six
 * Indian scripts, Devanagari अ, Bengali ক, Kannada ಅ, Tamil ம, Telugu మ and Malayalam ശ.
 * The script letters are listed twice so they come up a little more often than the marks.
 * Drawn in the system's fonts, which cover all six scripts.
 */
const ASCII_CHARS = [..."@#+=-;:.", ..."अকಅமమശ", ..."अকಅமమശ"];
let asciiCache: string[] | null = null;
function asciiTiles() {
  if (asciiCache) return asciiCache;
  const { size, cw, ch, font, tiles, blank } = ASCII;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const urls: string[] = [];
  for (let n = 0; n < tiles; n++) {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#000";
    ctx.font = `${font}px ui-monospace, Menlo, Consolas, monospace`;
    ctx.textBaseline = "top";
    for (let y = 0; y < size; y += ch) {
      for (let x = 0; x < size; x += cw) {
        if (Math.random() < blank) continue; // gaps, so the mark reads light
        ctx.fillText(
          ASCII_CHARS[Math.floor(Math.random() * ASCII_CHARS.length)],
          x,
          y,
          cw, // squeezed to its cell: the script letters run wider than the marks
        );
      }
    }
    // Two levels, like the field's dither: each pixel is fully in or out.
    const img = ctx.getImageData(0, 0, size, size);
    for (let i = 3; i < img.data.length; i += 4)
      img.data[i] = img.data[i] > 100 ? 255 : 0;
    ctx.putImageData(img, 0, 0);
    urls.push(c.toDataURL());
  }
  asciiCache = urls;
  return urls;
}

/** As Netra's: how far the frame can grow on this screen (1 only when it fits). */
function startAt(frame: number) {
  const view = document.documentElement.clientHeight;
  const max = view >= frame ? 1 : ((frame + view) / (2 * frame)) ** 2;
  return Math.min(0.985, max - 0.01);
}

/** Cheap repeatable noise per cell, so the edge breaks up a little without flickering. */
function hash(x: number, y: number) {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

/** BimaKavach's two ikat marks (the ikkat divider's ikkat-v1.svg, outlined, and ikkat-v2.svg, solid), 8 × 4. */
const IKAT_V1 =
  "M1.33962 1.5283C1.55845 1.5283 1.73585 1.35091 1.73585 1.13208C1.73585 0.913246 1.91325 0.735849 2.13208 0.735849H2.68868C2.89188 0.735849 3.0566 0.571124 3.0566 0.367924C3.0566 0.164725 3.22133 0 3.42453 0H4.57547C4.77867 0 4.9434 0.164725 4.9434 0.367924C4.9434 0.571124 5.10812 0.735849 5.31132 0.735849H6.01887C6.2377 0.735849 6.41509 0.913246 6.41509 1.13208C6.41509 1.35091 6.59249 1.5283 6.81132 1.5283L7.5283 1.5283C7.78881 1.5283 8 1.73949 8 2C8 2.26051 7.78881 2.4717 7.5283 2.4717H6.81132C6.59249 2.4717 6.41509 2.64909 6.41509 2.86792C6.41509 3.08675 6.2377 3.26415 6.01887 3.26415H5.31132C5.10812 3.26415 4.9434 3.42888 4.9434 3.63208C4.9434 3.83527 4.77867 4 4.57547 4L3.42453 4C3.22133 4 3.0566 3.83527 3.0566 3.63208C3.0566 3.42888 2.89188 3.26415 2.68868 3.26415H2.13208C1.91325 3.26415 1.73585 3.08675 1.73585 2.86792C1.73585 2.64909 1.55845 2.4717 1.33962 2.4717H0.471698C0.211187 2.4717 0 2.26051 0 2C0 1.73949 0.211186 1.5283 0.471698 1.5283H1.33962ZM3.24528 1.99071C3.24528 2.21467 3.42684 2.39623 3.6508 2.39623H4.38694C4.6109 2.39623 4.79245 2.21467 4.79245 1.99071C4.79245 1.76675 4.6109 1.5852 4.38694 1.5852L3.6508 1.5852C3.42684 1.5852 3.24528 1.76675 3.24528 1.99071Z";
const IKAT_V2 =
  "M1.33962 1.5283C1.55845 1.5283 1.73585 1.35091 1.73585 1.13208C1.73585 0.913245 1.91325 0.735849 2.13208 0.735849H2.68868C2.89188 0.735849 3.0566 0.571124 3.0566 0.367924C3.0566 0.164725 3.22133 0 3.42453 0H4.57547C4.77867 0 4.9434 0.164725 4.9434 0.367924C4.9434 0.571124 5.10812 0.735849 5.31132 0.735849H6.01887C6.2377 0.735849 6.41509 0.913245 6.41509 1.13208C6.41509 1.35091 6.59249 1.5283 6.81132 1.5283L7.5283 1.5283C7.78881 1.5283 8 1.73949 8 2C8 2.26051 7.78881 2.4717 7.5283 2.4717H6.81132C6.59249 2.4717 6.41509 2.64909 6.41509 2.86792C6.41509 3.08675 6.2377 3.26415 6.01887 3.26415H5.31132C5.10812 3.26415 4.9434 3.42888 4.9434 3.63208C4.9434 3.83527 4.77867 4 4.57547 4L3.42453 4C3.22133 4 3.0566 3.83527 3.0566 3.63208C3.0566 3.42888 2.89188 3.26415 2.68868 3.26415H2.13208C1.91325 3.26415 1.73585 3.08675 1.73585 2.86792C1.73585 2.64909 1.55845 2.4717 1.33962 2.4717H0.471698C0.211187 2.4717 0 2.26051 0 2C0 1.73949 0.211186 1.5283 0.471698 1.5283H1.33962Z";
/**
 * The ikat pattern tile (BimaNetra Figma 2123:22951), 18.93 × 15.2: four marks turned 30
 * degrees, rising to the right, two rows of two, solid and outlined alternating like a
 * checkerboard, the second row set a little to the left. Centres in tile units.
 */
const IKAT_TILE = { w: 18.9282, h: 15.1963 } as const;
const IKAT_MARKS = [
  { x: 6.6, y: 3.74, solid: true, col: 0, row: 0 },
  { x: 14.47, y: 4.44, solid: false, col: 1, row: 0 },
  { x: 4.47, y: 11.46, solid: false, col: 0, row: 1 },
  { x: 11.47, y: 11.46, solid: true, col: 1, row: 1 },
] as const;
/** The marks' turn and their size in the tile (Figma draws the 8 × 4 mark at 0.8). */
// The pattern follows the mark: each mark points along its diagonal, bottom left corner
// (0.08, 18.04) to top right (19.11, 1.82), about 40°, the way the turn runs; and the
// tile's columns lean with the mark's slanted sides (IKAT_LEAN, as in turnMasks).
// A little steeper than the diagonal itself (+8°, about 48°), which reads better.
const IKAT_TILT = Math.atan2(18.04 - 1.82, 19.11 - 0.08) + (8 * Math.PI) / 180;
const IKAT_MARK = 0.8;
/** Mask px per tile unit: the mask shows at about 0.7× over the logomark, so a mark is about 4px tall on screen. */
const IKAT = 1.8;

/**
 * The dither's masks, one per step, drawn once: what the sweep has reached at q. The
 * turn is woven from the ikat pattern tile instead of square pixels. Every mark is one
 * cell of the dither, on the tile's own regular grid, so the Bayer order stays even
 * (nothing clumps into bands). As the sweep passes a cell's threshold its ikat mark
 * appears (solid or outlined, as the tile alternates them), then swells, solid, until
 * past a second threshold it closes its cell, so the pattern resolves into the whole
 * colour with no jump at the end. The sweep travels on the diagonal, from the
 * mark's bottom left corner to its top right, with a little noise per cell.
 */
function turnMasks() {
  const W = COLS * 4;
  const H = ROWS * 4;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const v1 = new Path2D(IKAT_V1);
  const v2 = new Path2D(IKAT_V2);
  const tw = IKAT_TILE.w * IKAT;
  const th = IKAT_TILE.h * IKAT;
  const cos = Math.cos(IKAT_TILT);
  const sin = Math.sin(IKAT_TILT);
  const k = IKAT * IKAT_MARK;
  // The tile's layout, leaning as the mark does: 2.72 across for every 16.22 up.
  const lean = MARK_BOX.shear / MARK_BOX.height;
  type Cell = {
    x: number;
    y: number;
    solid: boolean;
    u: number;
    t1: number;
    t2: number;
  };
  const cells: Cell[] = [];
  for (let ty = -4; ty * th < H + 4 * th; ty++) {
    for (let tx = -4; tx * tw < W + 4 * tw; tx++) {
      for (const m of IKAT_MARKS) {
        const y = ty * th + m.y * IKAT;
        const x = tx * tw + m.x * IKAT + lean * (H - y);
        if (x < -tw || x > W + tw || y < -th || y > H + th) continue;
        const gc = tx * 2 + m.col + 2; // the cell's column and row in the mark grid
        const gr = ty * 2 + m.row + 2;
        const bayer = BAYER[(gr & 15) * 16 + (gc & 15)] + 0.5;
        const t1 = bayer * 0.85 + hash(gc, gr) * 0.15;
        // The cell's place on the slanted mark itself: a across its rows, b up from its
        // bottom edge (both 0..1 on the mark), so the turn follows the mark's own edges.
        const X = (x / W) * MARK_RIGHT;
        const Y = (y / H) * VB_H;
        const b = (MARK_BOX.bottom - Y) / MARK_BOX.height;
        const a = (X - MARK_BOX.left - MARK_BOX.shear * b) / MARK_BOX.width;
        cells.push({
          x,
          y,
          solid: m.solid,
          // 0 at the bottom left corner, 1 at the top right, by way of the edges: the
          // turn runs out along the bottom and up the left side first (both far corners
          // at 0.4), then closes in on the top right.
          u: sweepAt(clamp(a), clamp(b)),
          t1,
          t2: 0.45 + 0.55 * t1, // the cell fills in after its mark has shown a while
        });
      }
    }
  }
  const urls: string[] = [];
  for (let s = 0; s <= STEPS; s++) {
    const q = s / STEPS;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#000";
    for (const cell of cells) {
      const a = q >= 1 ? 2 : clamp(q * (1 + SOFT) - SOFT * cell.u);
      const on = cell.t1 * 0.55;
      if (a <= on) continue;
      // The mark, centred on its cell and turned to rise to the right. It arrives at the
      // tile's size, then swells (solid) until it closes its cell, so the pattern
      // resolves into the whole colour without a hard edge.
      const g = 1 + 2.4 * clamp((a - on) / (cell.t2 - on));
      const kg = k * g;
      ctx.setTransform(kg * cos, -kg * sin, kg * sin, kg * cos, cell.x, cell.y);
      ctx.translate(-4, -2);
      ctx.fill(cell.solid || g > 1.25 ? v2 : v1, "evenodd");
    }
    urls.push(c.toDataURL());
  }
  return urls;
}

/** The lockup in one colour: mark and wordmark in `ink`, the "BK" and arc cut out (the page colour). */
/** The logo's paths (BimaKavach's own SVG, 179 × 20). */
const WORD =
  "M23.6903 10.668L22.9047 14.8674H27.6992C28.9809 14.8674 30.887 14.4475 31.1751 12.9077C31.45 11.4379 29.7664 10.668 28.4848 10.668H23.6903ZM24.8992 4.20551L24.1966 7.96168H28.991C30.961 7.96168 31.7546 7.14512 31.9292 6.21191C32.0689 5.46534 31.6874 4.20551 29.6937 4.20551H24.8992ZM30.2174 1.40588C33.4929 1.40588 35.667 2.85235 35.0516 6.14192C34.8159 7.40175 33.9718 8.61493 32.3025 9.2915C34.1397 9.87476 34.472 11.9045 34.28 12.931C33.5991 16.5705 30.6039 17.7371 27.1623 17.7371C24.5278 17.7371 21.9169 17.7371 19.2823 17.7371L22.3374 1.40588C24.9483 1.40588 27.5829 1.40588 30.2174 1.40588ZM38.2375 17.7371H35.1282L38.1833 1.40588H41.2926L38.2375 17.7371ZM55.1765 17.7604L57.3937 5.90862L50.6553 13.001H50.0382L46.0765 5.88529L43.855 17.7604H40.722L43.7771 1.42921H47.3848L51.269 8.45161L57.7807 1.42921H61.3647L58.3096 17.7604H55.1765ZM73.984 17.7371L73.1598 14.6575H64.4728L62.4726 17.7371H59.0785L69.5863 1.40588H73.0042L77.4019 17.7371H73.984ZM72.4386 11.7878L70.6537 4.83543L66.2675 11.7878H72.4386ZM79.1351 17.7371L82.1902 1.40588H84.2314L82.8828 8.61493L91.5892 1.40588H94.1763L94.1545 1.52253L84.7306 9.26817L91.8595 17.5971L91.8333 17.7371H89.2699L82.6122 10.0614L81.1763 17.7371H79.1351ZM102.268 1.40588H104.594L108.992 17.7371H106.761L105.795 14.1442H96.3013L94.0152 17.7371H91.7604L102.268 1.40588ZM105.337 12.2778L103.047 3.45894L97.4575 12.2778H105.337ZM111.332 1.40588H113.635L116.697 15.3574L125.028 1.40588H127.306L117.383 17.7837H115.152L111.332 1.40588ZM134.07 1.40588H136.396L140.794 17.7371H138.563L137.597 14.1442H128.103L125.817 17.7371H123.562L134.07 1.40588ZM137.14 12.2778L134.849 3.45894L129.26 12.2778H137.14ZM156.495 15.5673C154.505 17.2005 152.149 17.9937 149.87 17.9937C144.008 17.9937 141.977 14.0042 142.765 9.66479C143.525 5.34869 147.183 1.14925 153.021 1.14925C155.229 1.14925 157.26 1.9658 158.639 3.59892L156.971 4.90542C155.92 3.66891 154.344 3.08566 152.659 3.08566C148.197 3.08566 145.444 6.25857 144.834 9.64146C144.262 12.9544 145.747 16.0573 150.233 16.0573C151.918 16.0573 153.82 15.404 155.309 14.1675L156.495 15.5673ZM170.211 17.7371L171.59 10.3647H162.096L160.717 17.7371H158.652L161.707 1.40588H163.772L162.449 8.47494H171.943L173.266 1.40588H175.331L172.276 17.7371H170.211Z";
const MARK =
  "M2.79952 2.15695C2.83404 1.96113 3.00418 1.81836 3.20302 1.81836H18.7093C18.964 1.81836 19.157 2.04834 19.1128 2.29921L16.398 17.6995C16.3635 17.8954 16.1934 18.0381 15.9945 18.0381H0.488264C0.23353 18.0381 0.0405415 17.8081 0.084764 17.5573L2.79952 2.15695Z";
/** The "K" and "B" cut out of the mark, and the arc (drawn inside the mark). */
const KO_K =
  "M12.7396 15.2071C12.7772 14.9749 12.8196 14.7436 12.8613 14.5122C12.8629 14.4869 12.8715 14.4629 12.8861 14.4425C13.0021 14.3323 13.1192 14.2242 13.2392 14.1132C13.2445 14.1083 13.2511 14.1038 13.2576 14.1005C13.296 14.0818 13.3421 14.0977 13.3609 14.1356C13.5343 14.4959 13.7078 14.8566 13.8813 15.2173C13.8919 15.2532 13.9258 15.2773 13.9633 15.2753C14.3826 15.272 14.1699 15.2753 14.5891 15.272C14.6144 15.272 14.5789 15.23 14.5724 15.2185C14.3225 14.7216 14.074 14.2238 13.8221 13.728C13.7972 13.6799 13.8221 13.6615 13.8503 13.6358C14.1993 13.3135 14.5487 12.9911 14.8985 12.67L14.9009 12.6684C14.9165 12.6541 14.9532 12.6214 14.9491 12.6051H14.8765C14.6458 12.6047 14.4156 12.6072 14.1846 12.6047C14.136 12.6023 14.0887 12.6206 14.0544 12.6553C13.7335 12.9613 13.4127 13.2657 13.0911 13.5693C13.0727 13.586 13.0535 13.6019 13.0209 13.6309C13.0792 13.2963 13.1343 12.9772 13.1902 12.6553C13.1902 12.6533 13.1911 12.6508 13.1911 12.6484C13.1911 12.6272 13.1739 12.61 13.1527 12.61H12.6123C12.5935 12.61 12.5776 12.6239 12.5747 12.6427C12.4196 13.5191 12.2649 14.3915 12.1094 15.2695C12.1518 15.2724 12.4347 15.2802 12.5649 15.2802C12.7049 15.2802 12.7274 15.281 12.7396 15.2063V15.2071Z";
const KO_B =
  "M11.631 13.9619V13.9611C11.624 13.9566 11.6179 13.9505 11.6134 13.9436C11.5963 13.9166 11.604 13.8807 11.631 13.8636C11.8465 13.7338 11.9771 13.4996 11.9738 13.2483C11.9677 12.9059 11.7097 12.6064 11.1934 12.6064H9.98108C9.95291 12.6064 9.92883 12.6264 9.92393 12.6542L9.47738 15.195C9.47697 15.1982 9.47656 15.2019 9.47656 15.2052C9.47656 15.237 9.50269 15.2631 9.53452 15.2627H10.726C11.266 15.2627 11.7812 15.1036 11.884 14.5682C11.9363 14.3328 11.8351 14.09 11.631 13.9615V13.9619ZM10.8072 14.8261H10.095C10.0913 14.8261 10.088 14.8261 10.0843 14.8253C10.0529 14.8192 10.0321 14.789 10.0378 14.7572L10.1525 14.1594C10.1578 14.1321 10.1815 14.1125 10.2093 14.1121H10.9281V14.1129C11.122 14.1129 11.3648 14.2116 11.3689 14.4352C11.373 14.7531 11.0273 14.8253 10.8072 14.8253V14.8261ZM11.0081 13.6734H10.3105C10.3068 13.6734 10.3031 13.6734 10.2999 13.6726C10.2684 13.6669 10.2476 13.6367 10.2533 13.6053L10.3464 13.0875C10.3513 13.0598 10.3754 13.0398 10.4031 13.0398H11.1146C11.3603 13.0398 11.4905 13.154 11.4905 13.3287C11.4905 13.5033 11.3273 13.6738 11.0081 13.6738V13.6734Z";
const ARC = "M2.04199 18.1191C3.442 10.236 11.0129 3.8457 18.9522 3.8457";

/** The inks, bottom to top: the old navy, the lighter edge, the new violet. */
const INKS = [OLD, EDGE, NEW] as const;

/**
 * The strobe: while the combination mark closes to the logomark, a thin line of light
 * crosses the mark's top edge, right to left, and is gone at the top left corner; the
 * turn follows. Once the mark is violet it comes back and runs once round it (T.lap).
 */
/**
 * Its run: a little after the combination mark starts closing to the logomark, the beam
 * appears at the mark's top right corner and shoots left along the top to the top left
 * corner, slowing and fading out as it gets there. GLIMPSE is
 * its run (ms); TOP_RIGHT is that corner's place round the outline (out of 100).
 */
const GLIMPSE = [T.close[0] + 450, T.close[1] - 350] as const;
const TOP_RIGHT = 25;
/** The first run is a hint, dimmer than the lap. */
const GLIMPSE_GAIN = 0.6;
/** The lap: softer than full, so it reads as light passing rather than a hard shine. */
const LAP_GAIN = 0.75;
/**
 * The neon pulse: once the ikat turn has made the logomark violet, it glows once, after
 * Kinetics' Neon Glow Pulse (a glow that swells and settles on an ease-in-out, there 2s a
 * breath, looping; here one breath, and round rather than following the edge). NEON is its
 * window (ms); NEON_INK the glow's colour, the lighter violet, which reads as light on
 * black where the brand violet would not.
 */
// With the dither: it peaks exactly halfway through the turn and is gone a little before
// the turn ends; the beam's lap follows (T.lap).
const NEON_MID = (T.turn[0] + T.turn[1]) / 2;
const NEON = [NEON_MID - 675, NEON_MID + 675] as const;
/** The glow's timings tried so far (ms), for the side by side at /logo-compare. */
/** For /logo-compare: the lap stretched to end just as the logomark starts opening. */
export const LONG_LAP = [T.lap[0], T.open[0]] as const;
export const NEON_TRIALS = {
  before: [T.turn[0] - 400, NEON_MID],
  after: NEON,
  original: [T.turn[1] - 150, T.turn[1] + 1350],
} as const satisfies Record<string, readonly [number, number]>;
const NEON_INK = EDGE;
/** The glow is round, not the mark's shape: a radial light about the mark's centre (logo units). */
const NEON_CX = 9.6;
const NEON_CY = 9.93;
const NEON_R = 17;
/** The tail stretches with the beam's speed: at this share of its top speed or more it is full length. */
const TAIL_SPEED = 0.45;
/**
 * The beam, after BimaNetra's border beam (the success page's greeting card, SuccessView's
 * hello-beam, there green: a hairline ring over the edge and a halo blurred 10px at 55%
 * behind it; a conic sweep that is clear for most of the turn, lavender through its tail,
 * brightest just behind the head, then gone): BEAM is its length round the outline (the
 * outline is 100), cut into SEGS pieces, each with its own colour and strength, tail to head.
 */
const BEAM = 36;
const SEGS = 18;
const BEAM_INKS = ["#e8e2ff", "#d1c6ff", "#a585ff"] as const; // Netra's subtle-bold, border, and the primary mixed in
const BEAM_SEGS = Array.from({ length: SEGS }, (_, k) => {
  const p = (k + 0.5) / SEGS; // 0 at the tail's end, 1 at the head
  const ink = BEAM_INKS[Math.min(2, Math.floor(p * 3))];
  // Fades in along the tail, peaks just behind the head, eases off at the very front.
  const strength = p ** 1.3 * (p > 0.9 ? 1 - (p - 0.9) * 4 : 1);
  return {
    back: (1 - (k + 1) / SEGS) * BEAM,
    len: BEAM / SEGS + 0.15,
    ink,
    strength,
  };
});
/** Expo in-out, for the strobe's run: a long, slow lift off, a swift pass, a long settle. */
const easeInOutExpo = (x: number) =>
  x <= 0
    ? 0
    : x >= 1
      ? 1
      : x < 0.5
        ? 2 ** (20 * x - 10) / 2
        : (2 - 2 ** (-20 * x + 10)) / 2;

function Lockup({ id, ink }: { id: string; ink: string }) {
  const body = `${WORD}${MARK}`;
  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      width={VB_W}
      height={VB_H}
      className="absolute inset-0 block overflow-visible"
      fill="none"
    >
      <defs>
        {/* The strobe's softness: a wide blur for the light behind the mark, a slight one
            for the line on its face. */}
        <filter
          id={`${id}-soft`}
          filterUnits="userSpaceOnUse"
          x="-6"
          y="-4"
          width="32"
          height="28"
        >
          <feGaussianBlur stdDeviation="0.15" />
        </filter>
        <clipPath id={`${id}-body`}>
          <path d={body} />
        </clipPath>
        <mask
          id={id}
          style={{ maskType: "alpha" }}
          maskUnits="userSpaceOnUse"
          x="0"
          y="1"
          width="20"
          height="18"
        >
          <path d={MARK} fill="#000" />
        </mask>
      </defs>
      {/* The body: wordmark and mark, flat. */}
      <path d={body} fill={ink} />
      <g clipPath={`url(#${id}-body)`}>
        {/* The strobe: strands of one dash each, run round the mark's outline (kept
            to their inner half by the clip, so the line is thin). */}
        <g data-strobe="" opacity="0" filter={`url(#${id}-soft)`}>
          {BEAM_SEGS.map(({ back, len, ink, strength }) => (
            <path
              key={back}
              d={MARK}
              pathLength={100}
              stroke={ink}
              strokeOpacity={Math.min(1, strength * 1.4)}
              strokeWidth="0.36"
              strokeDasharray={`${len} ${200 - len}`}
              data-len={len}
              data-back={back}
            />
          ))}
        </g>
      </g>
      <path d={KO_K} style={{ fill: "var(--color-bg)" }} />
      <path d={KO_B} style={{ fill: "var(--color-bg)" }} />
      <g mask={`url(#${id})`}>
        <path
          d={ARC}
          style={{ stroke: "var(--color-bg)" }}
          strokeWidth="0.647613"
          strokeMiterlimit="10"
        />
      </g>
    </svg>
  );
}

export default function IdentityLogo({
  neon: glowAt = NEON,
  lap: lapAt = T.lap,
  span,
}: {
  /** The beam's lap window (ms); T.lap by default, /logo-compare tries others. */
  lap?: readonly [number, number];
  /** The glow's window (ms); the page uses NEON, /logo-compare tries others. */
  neon?: readonly [number, number];
  /** Play only this stretch of the loop (ms from its start), looping it; the whole loop by default. Only /logo-compare sets it. */
  span?: readonly [number, number];
} = {}) {
  const from = span?.[0] ?? MARK_SPAN[0];
  const to = span?.[1] ?? MARK_SPAN[1];
  const root = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const lift = useRef<HTMLDivElement>(null);
  const neon = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLDivElement>(null);
  const glyphs = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const grow = useGrow();
  const uid = useId().replace(/:/g, "");
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [loops, setLoops] = useState(0);
  const [still, setStill] = useState(false);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setBox({ w: e.contentRect.width, h: e.contentRect.height }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // The 1200 × 675 stage scaled to cover the box, a pixel over on each side.
  const k = box ? Math.max((box.w + 2) / FW, (box.h + 2) / FH) : 1;
  const stage = box
    ? `translate(${(box.w - FW * k) / 2}px, ${(box.h - FH * k) / 2}px) scale(${k})`
    : undefined;

  useEffect(() => {
    const el = root.current;
    const lg = logo.current;
    const lf = lift.current;
    const gx = glyphs.current;
    if (!el || !lg || !lf || !gx) return;
    // The ASCII texture: as the combination mark, the logo shows only through small
    // characters, a few sets of them cycled so it flickers like the old ASCII field. It
    // fills in solid as the mark closes to the logomark (a second, plain mask layer whose
    // opacity is how far the close has gone), so the logomark and its colour turn are clean,
    // and goes back to characters as it opens.
    const tiles = asciiTiles();
    gx.style.maskSize =
      gx.style.webkitMaskSize = `${ASCII.size}px ${ASCII.size}px, 100% 100%`;
    gx.style.maskRepeat = gx.style.webkitMaskRepeat = "repeat, no-repeat";
    let lastMask = "";
    const showAscii = (i: number, solid: number) => {
      const m = `url(${tiles[i]}), linear-gradient(rgba(0,0,0,${solid.toFixed(3)}), rgba(0,0,0,${solid.toFixed(3)}))`;
      if (m === lastMask) return;
      lastMask = m;
      gx.style.maskImage = gx.style.webkitMaskImage = m;
    };
    let masks: string[] | null = null;
    const last: (number | string)[] = [-1, -1, -1];
    // The neon pulse: one breath, its strength on a sine (Kinetics' ease-in-out), driving
    // the glow round the mark (the neon box, behind the logo, unclipped) and inside it.
    const nb = neon.current;
    let lastNeon = "";
    const neonAt = (t: number, transform: string) => {
      const f = seg(t, glowAt);
      const k =
        t > glowAt[0] && t < glowAt[1] ? Math.sin(Math.PI * f) ** 1.4 : 0;
      const key = k.toFixed(3);
      // It swells a little as it brightens, about the mark's centre.
      if (nb)
        nb.style.transform = `${transform} translate(${NEON_CX}px, ${NEON_CY}px) scale(${lerp(0.85, 1.1, k).toFixed(3)}) translate(${-NEON_CX}px, ${-NEON_CY}px)`;
      if (key === lastNeon) return;
      lastNeon = key;
      if (nb) {
        nb.style.opacity = key;
      }
    };
    const strobes = [...gx.querySelectorAll<SVGGElement>("[data-strobe]")];
    const strands = strobes.flatMap((g) => [
      ...g.querySelectorAll<SVGPathElement>("[data-len]"),
    ]);
    let lastStrobe = "";
    /**
     * Where the beam's head is at t (round the outline, 0 to 100), which way it is going,
     * how fast as a share of its top speed, and how bright the beam is; null when it is off.
     */
    const beamAt = (t: number) => {
      // Two runs: from the top right corner left along the top, gone at the top left
      // (the turn starts as it dims); then, the moment the mark is violet, back from the
      // top left once round, dimming as it gets home (the open starts as it does).
      const runs = [
        { span: GLIMPSE, from: TOP_RIGHT, to: 0, gain: GLIMPSE_GAIN },
        { span: lapAt, from: 0, to: 100, gain: LAP_GAIN },
      ] as const;
      const run = runs.find(({ span: [a, b] }) => t >= a && t <= b);
      if (!run) return null;
      const at = (x: number) =>
        lerp(run.from, run.to, easeInOutExpo(seg(x, run.span)));
      const head = at(t);
      const v = (at(t + 8) - at(t - 8)) / 16; // outline units per ms
      const [a, b] = run.span;
      const top = (Math.abs(run.to - run.from) / (b - a)) * 3.5; // the expo's peak, near enough
      const f = seg(t, run.span);
      // Fades in as it sets off and out as it arrives.
      const alpha =
        run.gain *
        Math.sin((Math.PI / 2) * Math.min(1, f * 4, (1 - f) * 3.2)) ** 0.6;
      return {
        head,
        dir: run.to > run.from ? 1 : -1,
        speed: Math.min(1, Math.abs(v) / top / TAIL_SPEED),
        alpha,
      };
    };
    const strobeAt = (t: number) => {
      const b = beamAt(t);
      const key = b
        ? `${b.head.toFixed(2)}|${b.dir}|${b.speed.toFixed(3)}|${b.alpha.toFixed(3)}`
        : "off";
      if (key === lastStrobe) return;
      lastStrobe = key;
      for (const g of strobes)
        g.setAttribute("opacity", b ? b.alpha.toFixed(3) : "0");
      if (!b) return;
      // The tail trails the head, as long as the beam is fast: a point when it stops.
      const k = Math.max(0.04, b.speed);
      for (const p of strands) {
        const len = Number(p.dataset.len) * k;
        const back = Number(p.dataset.back) * k;
        p.style.strokeDasharray = `${len.toFixed(2)} ${(200 - len).toFixed(2)}`;
        // Going round (dir 1) the piece sits behind the head at lower places; going back
        // (dir -1), at higher ones.
        const start = b.dir > 0 ? b.head - back - len : b.head + back;
        p.style.strokeDashoffset = `${(-start).toFixed(2)}`;
      }
    };

    /** Shows a layer whole ("all"), not at all ("none"), or through the dither at step q. */
    const reveal = (i: number, q: number | "all" | "none") => {
      const n = layers.current[i];
      if (!n || last[i] === q) return;
      last[i] = q;
      if (q === "none") {
        n.style.visibility = "hidden";
        return;
      }
      n.style.visibility = "visible";
      if (q === "all") {
        n.style.maskImage = n.style.webkitMaskImage = "none";
        return;
      }
      masks ??= turnMasks();
      n.style.maskImage =
        n.style.webkitMaskImage = `url(${masks[q as number]})`;
    };

    const frame = (t: number) => {
      // The shape, as /netra's opening logo: e 0 the combination mark, 1 the logomark;
      // the open is the close played backwards.
      const e =
        t < T.open[0]
          ? easeInOut(seg(t, T.close))
          : 1 - easeInOut(seg(t, T.open));
      const hidden = (VB_W - MARK_RIGHT) * clamp(e / 0.82); // the clip finishes a little before the scale
      const s = lerp(COMBO_SCALE, MARK_SCALE, e);
      const cx = (VB_W - hidden) / 2;
      const place = `translate(${FW / 2 - cx * s}px, ${FH / 2 - (VB_H / 2) * s}px) scale(${s})`;
      lg.style.transform = place;
      const lifted = `${place} translateY(${(t < T.sink[0] ? 1 - easeOut(seg(t, T.rise)) : easeIn(seg(t, T.sink))) * 110}%)`;
      neonAt(t, lifted);
      if (halo.current) halo.current.style.transform = lifted;
      lg.style.clipPath = `inset(0 ${hidden.toFixed(3)}px 0 0)`;
      strobeAt(t);
      const up =
        t < T.sink[0] ? 1 - easeOut(seg(t, T.rise)) : easeIn(seg(t, T.sink));
      lf.style.transform = `translateY(${up * 110}%)`;

      // The colour: navy until the turn, violet after; through it, the dither, the lighter
      // violet a step ahead of the violet.
      showAscii(Math.floor(t / (1000 / ASCII.fps)) % tiles.length, e);
      const p = easeSine(seg(t, T.turn));
      if (t < T.turn[0]) {
        reveal(0, "all");
        reveal(1, "none");
        reveal(2, "none");
      } else if (t < T.turn[1]) {
        reveal(0, "all");
        reveal(1, Math.round(clamp(p * (1 + LEAD)) * STEPS));
        reveal(2, Math.round(clamp(p * (1 + LEAD) - LEAD) * STEPS));
      } else {
        reveal(0, "none");
        reveal(1, "none");
        reveal(2, "all");
      }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = window.setTimeout(() => {
        setStill(true);
        frame(T.open[1] + 1);
      });
      return () => window.clearTimeout(id);
    }

    let raf = 0;
    let t0 = 0;
    let inView = false;
    const ready = () => inView && grow.get() >= startAt(el.offsetHeight);
    const reset = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      t0 = 0;
      frame(from);
    };
    const tick = (now: number) => {
      if (!t0) t0 = now;
      let t = from + now - t0;
      if (t >= to) {
        if (!ready()) {
          reset();
          return;
        }
        t0 = now;
        t = from;
        setLoops((l) => l + 1);
      }
      frame(t);
      raf = requestAnimationFrame(tick);
    };
    const maybeStart = () => {
      if (raf || !ready()) return;
      t0 = 0;
      setLoops((l) => l + 1);
      raf = requestAnimationFrame(tick);
    };
    frame(from);
    // Draw the dither's masks while idle, so the turn never waits on them.
    const idle = window.setTimeout(() => (masks ??= turnMasks()), 300);
    const io = new IntersectionObserver(
      ([en]) => {
        inView = en.isIntersecting;
        if (inView) maybeStart();
        else reset();
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    const off = grow.on("change", maybeStart);
    return () => {
      window.clearTimeout(idle);
      io.disconnect();
      off();
      cancelAnimationFrame(raf);
    };
  }, [grow, glowAt, lapAt, from, to]);

  return (
    <div
      ref={root}
      aria-hidden
      className="absolute inset-0 overflow-hidden bg-bg"
    >
      {/* The stars and the glass fade out toward the frame's edges (FEATHER), so the stars
          drift away faintly and no cropped edge shows. */}
      <div className="absolute inset-0" style={FEATHER}>
        <Stars />
        {/* The glass: one fill, black at 10%, the same all through the loop. */}
        <div className="absolute inset-0 bg-black/10" />
      </div>
      <div
        ref={glyphs}
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: FW, height: FH, transform: stage }}
      >
        {/* The pulse's glow: a soft round light behind the mark, outside the logo's box
            so nothing clips it; it follows the logo's place. */}
        <div
          ref={neon}
          className="pointer-events-none absolute left-0 top-0 origin-top-left"
          style={{ width: VB_W, height: VB_H, opacity: 0 }}
        >
          <svg
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            width={VB_W}
            height={VB_H}
            className="absolute inset-0 block overflow-visible"
          >
            <defs>
              <radialGradient id={`${uid}-neon`}>
                <stop offset="0" stopColor={NEON_INK} stopOpacity="0.55" />
                <stop offset="0.35" stopColor={NEON_INK} stopOpacity="0.28" />
                <stop offset="0.7" stopColor={NEON_INK} stopOpacity="0.07" />
                <stop offset="1" stopColor={NEON_INK} stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle
              cx={NEON_CX}
              cy={NEON_CY}
              r={NEON_R}
              fill={`url(#${uid}-neon)`}
            />
          </svg>
        </div>
        {/* The strobe's light behind the mark: wide, blurred strands round its edge, so the
            light seems to come from behind it. Outside the logo's box (which clips to the
            mark while the wordmark is away) so its glow is never cut; follows the logo. */}
        <div
          ref={halo}
          className="pointer-events-none absolute left-0 top-0 origin-top-left"
          style={{ width: VB_W, height: VB_H }}
        >
          <svg
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            width={VB_W}
            height={VB_H}
            className="absolute inset-0 block overflow-visible"
            fill="none"
          >
            <defs>
              <filter
                id={`${uid}-halo`}
                filterUnits="userSpaceOnUse"
                x="-8"
                y="-6"
                width="36"
                height="32"
              >
                <feGaussianBlur stdDeviation="1.15" />
              </filter>
            </defs>
            <g data-strobe="" opacity="0" filter={`url(#${uid}-halo)`}>
              {BEAM_SEGS.map(({ back, len, ink, strength }) => (
                <path
                  key={back}
                  d={MARK}
                  pathLength={100}
                  stroke={ink}
                  strokeOpacity={strength}
                  strokeWidth="1.5"
                  strokeDasharray={`${len} ${200 - len}`}
                  data-len={len}
                  data-back={back}
                />
              ))}
            </g>
          </svg>
        </div>
        {/* The logo in its own box, which is also the rise's mask. */}
        <div
          ref={logo}
          className="absolute left-0 top-0 origin-top-left overflow-hidden"
          style={{ width: VB_W, height: VB_H }}
        >
          <div ref={lift} className="absolute inset-0">
            {INKS.map((ink, i) => (
              <div
                key={ink}
                ref={(n) => {
                  layers.current[i] = n;
                }}
                className={`absolute inset-0 [mask-position:0_0] [mask-repeat:no-repeat] [-webkit-mask-repeat:no-repeat] ${i === 0 ? "" : "invisible"}`}
                // The dither's masks cover only the mark (the wordmark is away while it runs).
                style={{
                  maskSize: `${(MARK_RIGHT / VB_W) * 100}% 100%`,
                  WebkitMaskSize: `${(MARK_RIGHT / VB_W) * 100}% 100%`,
                }}
              >
                <Lockup id={`${uid}-${i}`} ink={ink} />
              </div>
            ))}
          </div>
        </div>
      </div>
      {!still && loops > 0 && (
        <LoopBar key={loops} seconds={(to - from) / 1000} once />
      )}
    </div>
  );
}

/**
 * The frame as a window onto the page's starfield: the gutters' stars (SheetGutters,
 * same numbers) carried on across it. They live in screen coordinates and stream out
 * from the middle of the screen, so they stay put while the frame scrolls past, as if
 * seen through it. Steps at 12fps, only while the frame is on screen; ink-coloured; one
 * still field under reduced motion.
 */
function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    type Star = {
      x: number;
      y: number;
      born: number;
      life: number;
      peak: number;
      size: number;
      spark: number;
    };
    let stars: Star[] = [];
    let raf = 0;
    let last = 0;
    let on = false;
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const rect = () => c.getBoundingClientRect();
    const spawn = (r: DOMRect, now: number, anyAge: boolean): Star => {
      const life = lifetime();
      return {
        x: rand(r.left, r.right),
        y: rand(r.top, r.bottom),
        born: anyAge ? now - Math.random() * life * 1000 : now,
        life,
        peak: rand(...PEAK),
        size: Math.random() < 0.7 ? 1 : Math.random() < 0.7 ? 1.5 : 2,
        spark: 1,
      };
    };
    const target = (r: DOMRect) =>
      Math.round((r.width * r.height) / AREA_PER_STAR);

    const paint = (now: number, dt: number) => {
      const r = rect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(r.width * dpr);
      const h = Math.round(r.height * dpr);
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, r.width, r.height);
      ctx.fillStyle =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--color-ink")
          .trim() || "#fff";
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const grow = Math.exp(EXPAND * dt);
      stars = stars.filter((s) => {
        s.x = cx + (s.x - cx) * grow;
        s.y = cy + (s.y - cy) * grow;
        if (dt) s.spark = 1 + (Math.random() * 2 - 1) * TWINKLE;
        const age = (now - s.born) / 1000 / s.life;
        if (age >= 1) return false;
        if (
          s.x < r.left - 2 ||
          s.x > r.right + 2 ||
          s.y < r.top - 2 ||
          s.y > r.bottom + 2
        )
          return false;
        const level =
          BIRTH +
          (1 - BIRTH) * Math.min(1, age / 0.8) -
          (age > 0.8 ? (1 - DEATH) * ((age - 0.8) / 0.2) : 0);
        ctx.globalAlpha = Math.max(0, Math.min(1, s.peak * level * s.spark));
        ctx.fillRect(
          Math.round(s.x - r.left),
          Math.round(s.y - r.top),
          s.size,
          s.size,
        );
        return true;
      });
      const n = target(r);
      while (stars.length < n) stars.push(spawn(r, now, false));
    };

    const fill = (now: number) => {
      const r = rect();
      stars = Array.from({ length: target(r) }, () => spawn(r, now, true));
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const now = performance.now();
      fill(now);
      paint(now, 0);
      return;
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 1000 / FPS) return;
      const dt = last ? Math.min(0.25, (now - last) / 1000) : 0;
      last = now;
      paint(now, dt);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) {
        on = true;
        last = 0;
        fill(performance.now());
        raf = requestAnimationFrame(tick);
      } else if (!e.isIntersecting && on) {
        on = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(c);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
