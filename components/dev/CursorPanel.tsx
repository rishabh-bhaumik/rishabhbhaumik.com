"use client";

import { useState } from "react";
import {
  setCursorFile,
  setCursorOverride,
  useCursorState,
  type CursorConfig,
  type CursorFile,
} from "@/lib/cursor-config";

/*
 * The Cursor trail drawer (dev tools): sliders that change this tab's cursor live; named
 * presets to save, load and delete; which preset the site uses by default; and pages given
 * their own preset. "Push to prod" writes it all to data/cursor.json (dev server only), and the
 * settings showing now (the sliders) become the default preset's; it goes live on the site
 * with the next commit and push.
 */

const FIELDS: { key: keyof Omit<CursorConfig, "trail">; label: string; min: number; max: number; step: number; unit: string }[] = [
  { key: "size", label: "Cursor size", min: 2, max: 32, step: 1, unit: "px" },
  { key: "head", label: "Trail width at the cursor", min: 0, max: 48, step: 1, unit: "px" },
  { key: "life", label: "Trail length", min: 0, max: 2000, step: 10, unit: "ms" },
  { key: "cell", label: "Pixel size (dither grid)", min: 1, max: 8, step: 1, unit: "px" },
];

/** Pages that can have their own preset. */
const ROUTES = ["/", "/work", "/about", "/play", "/netra", "/netra2", "/draft", "/bima-saathi", "/peetal", "/bimakavach-identity", "/resume"];

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

async function write(f: CursorFile) {
  const res = await fetch("/api/cursor-config", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(f),
  });
  if (!res.ok) throw new Error(await res.text());
  return ((await res.json()) as { saved: CursorFile }).saved;
}

const LABEL = "text-12 uppercase tracking-[0.01em] text-subtle";
const SMALL_BTN =
  "rounded-[6px] border-[0.5px] border-rule px-2 py-1 text-12 text-ink transition-colors hover:border-faint disabled:opacity-40";

export default function CursorPanel() {
  const { file, path, override, config } = useCursorState();
  const [draft, setDraft] = useState<CursorFile>(file);
  const [name, setName] = useState("");
  const [status, setStatus] = useState<string>("");
  // What Push to prod writes: the draft, with the default preset set to what's showing now.
  const pushed: CursorFile = { ...draft, presets: { ...draft.presets, [draft.default]: config } };
  const dirty = !same(pushed, file);

  const save = async (next: CursorFile, done: string) => {
    setStatus("Saving…");
    try {
      const saved = await write(next);
      setCursorFile(saved);
      setDraft(saved);
      setStatus(done);
    } catch {
      setStatus("Couldn't save (only works on the dev server).");
    }
  };

  const savePreset = () => {
    const key = name.trim();
    if (!key) return;
    void save({ ...draft, presets: { ...draft.presets, [key]: config } }, `Saved “${key}”.`);
    setName("");
  };

  const remove = (key: string) => {
    const presets = { ...draft.presets };
    delete presets[key];
    const pages = Object.fromEntries(Object.entries(draft.pages).filter(([, v]) => v !== key));
    setDraft({ ...draft, presets, pages });
  };

  const names = Object.keys(draft.presets);

  return (
    <div className="flex flex-col gap-8">
      {/* Live editor */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <p className={LABEL}>Live on this tab</p>
          <button type="button" onClick={() => setCursorOverride(null)} disabled={!override} className={SMALL_BTN}>
            Back to saved
          </button>
        </div>
        {FIELDS.map((f) => (
          <label key={f.key} className="flex flex-col gap-2">
            <span className="flex justify-between text-12 text-subtle">
              {f.label}
              <span className="tabular-nums text-ink">
                {config[f.key]}
                {f.unit}
              </span>
            </span>
            <input
              type="range"
              min={f.min}
              max={f.max}
              step={f.step}
              value={config[f.key]}
              onChange={(e) => setCursorOverride({ ...config, [f.key]: Number(e.target.value) })}
              className="accent-[var(--color-ink)]"
            />
          </label>
        ))}
        <label className="flex items-center gap-3 text-12 text-subtle">
          <input
            type="checkbox"
            checked={config.trail}
            onChange={(e) => setCursorOverride({ ...config, trail: e.target.checked })}
            className="accent-[var(--color-ink)]"
          />
          Trail
        </label>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            savePreset();
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Preset name"
            maxLength={60}
            className="h-8 min-w-0 flex-1 rounded-[6px] border-[0.5px] border-rule bg-bg px-2 text-12 text-ink placeholder:text-faint"
          />
          <button type="submit" disabled={!name.trim()} className={SMALL_BTN}>
            Save as preset
          </button>
        </form>
      </section>

      {/* Presets */}
      <section className="flex flex-col gap-3 border-t border-rule pt-6">
        <p className={LABEL}>Presets</p>
        <ul className="flex flex-col gap-2">
          {names.map((key) => {
            const p = draft.presets[key];
            return (
              <li key={key} className="flex items-center gap-2 rounded-[8px] bg-bg/60 px-3 py-2">
                <label className="flex min-w-0 flex-1 items-center gap-2 text-12 text-ink" title="Use on the site by default">
                  <input
                    type="radio"
                    name="cursor-default"
                    checked={draft.default === key}
                    onChange={() => setDraft({ ...draft, default: key })}
                    className="accent-[var(--color-ink)]"
                  />
                  <span className="truncate">{key}</span>
                  <span className="shrink-0 tabular-nums text-faint">
                    {p.size}/{p.head}/{p.life}ms
                  </span>
                </label>
                <button type="button" onClick={() => setCursorOverride(p)} className={SMALL_BTN}>
                  Try
                </button>
                <button type="button" onClick={() => remove(key)} disabled={draft.default === key} className={SMALL_BTN} aria-label={`Delete ${key}`}>
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
        <p className="text-12 leading-[1.6] text-faint">The selected one is the site&rsquo;s default.</p>
      </section>

      {/* Pages */}
      <section className="flex flex-col gap-3 border-t border-rule pt-6">
        <p className={LABEL}>Pages</p>
        <ul className="flex flex-col gap-1.5">
          {ROUTES.map((route) => (
            <li key={route} className="flex items-center justify-between gap-3 text-12">
              <span className={route === path ? "text-ink" : "text-subtle"}>
                {route}
                {route === path && " (this page)"}
              </span>
              <select
                value={draft.pages[route] ?? ""}
                onChange={(e) => {
                  const pages = { ...draft.pages };
                  if (e.target.value) pages[route] = e.target.value;
                  else delete pages[route];
                  setDraft({ ...draft, pages });
                }}
                className="h-7 max-w-[180px] rounded-[6px] border-[0.5px] border-rule bg-bg px-1.5 text-12 text-ink"
              >
                <option value="">Default ({draft.default})</option>
                {names.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      </section>

      {/* Push */}
      <section className="sticky bottom-0 -mx-5 flex flex-col gap-2 border-t border-rule bg-surface px-5 py-4">
        <button
          type="button"
          onClick={() =>
            void save(pushed, `Pushed: these settings are now “${draft.default}”, the default. Commit and push to put them on the live site.`).then(
              () => setCursorOverride(null),
            )
          }
          disabled={!dirty}
          className="h-10 rounded-[8px] bg-ink px-4 text-14 text-bg transition-opacity disabled:opacity-40"
        >
          Push to prod
        </button>
        <p aria-live="polite" className="text-12 leading-[1.6] text-subtle">
          {status || (dirty ? `Push to make these settings the default (“${draft.default}”).` : "Matches what's saved.")}
        </p>
      </section>
    </div>
  );
}
