"use client";

import { useEffect, useRef } from "react";
import { getCursorConfig, useCursorConfig } from "@/lib/cursor-config";

/*
 * The cursor's trail (after ashlendesign.vercel.app's): square stamps along the pointer's
 * path, snapped to the pixel grid, tapering from the cursor's own 6px to nothing. Where the
 * reference changes colour, this stays in the ink colour (white in dark, ink in light) and
 * fades the 8-bit way: an ordered 4×4 Bayer dither on a 2px grid, so the tail thins out into
 * scattered pixels rather than going translucent. The dither is fixed to the screen, so the
 * pattern never crawls.
 *
 * A plain 2D canvas over the window; each frame only touches the trail's own bounding box,
 * and the work is capped (MAX_STEPS in-between stamps a move, MAX_POINTS alive), so it can't
 * pile up. It draws only while there's trail, hides from the compositor when idle, stops with
 * the tab, and takes no pointer, focus or screen reader. Mouse only. PixelCursor mounts it
 * only where its square runs, and never under reduced motion.
 */

/*
 * Its grid (`cell`: the canvas is drawn at 1/cell of the window and scaled up, pixelated),
 * length (`life`, ms) and width at the cursor (`head`, px, tapering to nothing) come from
 * lib/cursor-config (data/cursor.json, or live from /internal-curser-control).
 */
/** Spacing of the in-between stamps on a fast move, in cells; at most MAX_STEPS of them a move. */
const SPACING = 1;
const MAX_STEPS = 64;
const MAX_POINTS = 600;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

type Point = { x: number; y: number; at: number };

export default function DitherTrail({ color }: { color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef(color);
  const resizeRef = useRef<(() => void) | null>(null);
  const { cell } = useCursorConfig();

  // A new grid needs a new canvas size.
  useEffect(() => {
    resizeRef.current?.();
  }, [cell]);

  useEffect(() => {
    colorRef.current = color;
  }, [color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const points: Point[] = [];
    let raf = 0;
    let last: { x: number; y: number } | null = null;
    let shown = false;
    // The box drawn last frame, cleared at the start of the next.
    let drawn: [number, number, number, number] | null = null;
    let field = new Float32Array(0);
    let rgb: [number, number, number] = [255, 255, 255];

    // The grid this canvas is sized for; points are kept in its cells.
    let CELL = getCursorConfig().cell;
    const size = () => {
      const next = getCursorConfig().cell;
      if (next !== CELL) {
        points.length = 0;
        last = null;
      }
      CELL = next;
      canvas.width = Math.ceil(window.innerWidth / CELL);
      canvas.height = Math.ceil(window.innerHeight / CELL);
      drawn = null;
    };
    size();
    resizeRef.current = size;

    const show = (v: boolean) => {
      if (shown === v) return;
      shown = v;
      canvas.style.visibility = v ? "visible" : "hidden";
    };

    // The ink colour as numbers (from the cursor square's computed colour).
    const readColor = () => {
      const m = colorRef.current.match(/\d+(\.\d+)?/g);
      if (m && m.length >= 3) rgb = [+m[0], +m[1], +m[2]];
    };

    const frame = (now: number) => {
      raf = 0;
      const { head } = getCursorConfig();
      const LIFE = Math.max(16, getCursorConfig().life);
      const HEAD = head / CELL;
      // Drop the expired stamps (oldest first).
      let dead = 0;
      while (dead < points.length && now - points[dead].at >= LIFE) dead++;
      if (dead) points.splice(0, dead);

      if (drawn) ctx.clearRect(drawn[0], drawn[1], drawn[2], drawn[3]);
      drawn = null;
      if (!points.length) {
        show(false);
        return;
      }

      // The trail's box, a stamp's reach around every live point.
      const r = HEAD / 2 + 1;
      let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
      for (const p of points) {
        x0 = Math.min(x0, p.x);
        y0 = Math.min(y0, p.y);
        x1 = Math.max(x1, p.x);
        y1 = Math.max(y1, p.y);
      }
      x0 = Math.max(0, Math.floor(x0 - r));
      y0 = Math.max(0, Math.floor(y0 - r));
      x1 = Math.min(canvas.width, Math.ceil(x1 + r));
      y1 = Math.min(canvas.height, Math.ceil(y1 + r));
      const w = x1 - x0;
      const h = y1 - y0;
      if (w <= 0 || h <= 0) {
        raf = requestAnimationFrame(frame);
        return;
      }

      // Each stamp: a square, snapped to the grid, its size and strength falling with age.
      if (field.length < w * h) field = new Float32Array(w * h);
      else field.fill(0, 0, w * h);
      for (const p of points) {
        const t = 1 - (now - p.at) / LIFE;
        const half = (HEAD / 2) * Math.sqrt(t);
        if (half < 0.5) continue;
        const sx = Math.max(x0, Math.round(p.x - half));
        const ex = Math.min(x1, Math.round(p.x + half));
        const sy = Math.max(y0, Math.round(p.y - half));
        const ey = Math.min(y1, Math.round(p.y + half));
        for (let y = sy; y < ey; y++) {
          const row = (y - y0) * w;
          for (let x = sx; x < ex; x++) {
            const i = row + x - x0;
            if (field[i] < t) field[i] = t;
          }
        }
      }

      // Then the dither: a pixel is on where its strength beats its Bayer threshold.
      const image = ctx.createImageData(w, h);
      const data = image.data;
      const [cr, cg, cb] = rgb;
      for (let y = 0; y < h; y++) {
        const by = ((y + y0) & 3) * 4;
        const row = y * w;
        for (let x = 0; x < w; x++) {
          const v = field[row + x];
          if (v > 0 && v > BAYER[by + ((x + x0) & 3)]) {
            const o = (row + x) * 4;
            data[o] = cr;
            data[o + 1] = cg;
            data[o + 2] = cb;
            data[o + 3] = 255;
          }
        }
      }
      ctx.putImageData(image, x0, y0);
      drawn = [x0, y0, w, h];
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!shown) {
        readColor();
        show(true);
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      const x = e.clientX / CELL;
      const y = e.clientY / CELL;
      if (last) {
        const dx = x - last.x;
        const dy = y - last.y;
        const steps = Math.min(MAX_STEPS, Math.floor(Math.hypot(dx, dy) / SPACING));
        // Spread the in-between stamps back over the last frame's time, so a fast move
        // tapers along its length instead of landing all at once.
        for (let i = 1; i < steps; i++) {
          const f = i / steps;
          points.push({ x: last.x + dx * f, y: last.y + dy * f, at: now - (1 - f) * 16 });
        }
      }
      points.push({ x, y, at: now });
      if (points.length > MAX_POINTS) points.splice(0, points.length - MAX_POINTS);
      last = { x, y };
      wake();
    };
    // Leaving the window (or into an iframe): the next stroke starts fresh, not with a line
    // across the screen.
    const onLeave = () => {
      last = null;
    };
    const onOver = (e: PointerEvent) => {
      if (e.target instanceof HTMLIFrameElement) last = null;
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        cancelAnimationFrame(raf);
        raf = 0;
        points.length = 0;
        last = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawn = null;
        show(false);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerover", onOver);
    window.addEventListener("blur", onLeave);
    window.addEventListener("resize", size);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("resize", size);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      tabIndex={-1}
      className="pointer-events-none fixed inset-0 z-[9998] size-full [image-rendering:pixelated]"
      style={{ visibility: "hidden" }}
    />
  );
}
