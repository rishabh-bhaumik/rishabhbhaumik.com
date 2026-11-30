import { writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * The dev tools' Cursor trail drawer saves through this: writes data/cursor.json (named
 * presets, the default one, page assignments), the file the site reads its cursor from.
 * Only on the dev server (the deployed site can't write its own code); changes go live with
 * the next commit and push.
 */

const LIMITS = { size: [2, 32], head: [0, 48], life: [0, 2000], cell: [1, 8] } as const;

function preset(raw: unknown) {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const out: Record<string, number | boolean> = {};
  for (const [key, [lo, hi]] of Object.entries(LIMITS)) {
    const v = Number(r[key]);
    if (!Number.isFinite(v)) return null;
    out[key] = Math.min(hi, Math.max(lo, Math.round(v)));
  }
  out.trail = r.trail !== false;
  return out;
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response("Not available", { status: 404 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Expected JSON" }, { status: 400 });
  }
  const presets: Record<string, ReturnType<typeof preset>> = {};
  for (const [name, raw] of Object.entries((body.presets as Record<string, unknown>) ?? {})) {
    const p = preset(raw);
    const key = name.trim().slice(0, 60);
    if (p && key) presets[key] = p;
  }
  const names = Object.keys(presets);
  if (!names.length) return Response.json({ error: "At least one preset" }, { status: 400 });
  const def = typeof body.default === "string" && presets[body.default] ? body.default : names[0];
  const pages: Record<string, string> = {};
  for (const [route, name] of Object.entries((body.pages as Record<string, unknown>) ?? {})) {
    if (typeof name === "string" && presets[name] && /^\/[\w\-/]*$/.test(route)) pages[route] = name;
  }
  const saved = { default: def, presets, pages };
  await writeFile(path.join(process.cwd(), "data", "cursor.json"), JSON.stringify(saved, null, 2) + "\n");
  return Response.json({ saved });
}
