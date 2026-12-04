"use client";

import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import sources from "@/generated/sources.json";
import { REGISTERED_EXHIBITS, renderExhibit } from "./exhibits/ExhibitRegistry";
import type { ExhibitMount, TermMode, WorldDepth } from "./exhibits/types";
import { PRACTICE_GUIDES } from "./practice";
import "./exhibits/exhibits.css";

/**
 * PsyDev is built from index.html at the top of the repository: the
 * single-file page, with its styles, content and app scripts inline.
 * scripts/sync-from-html.mjs splits it into files before every dev run and
 * build, and lists them in generated/sources.json:
 *   - sources.content  all of PsyDev's text, as JSON
 *   - sources.scripts  the page's scripts, in page order (state, drawings,
 *                      screens, then any add-ons such as the UX layer)
 * The scripts read the content from a
 * <script type="application/json" id="content"> element, as the original
 * page did, so that element is added first. They then run once, in order.
 */
const FAILED = '<main class="ui-wrap" style="padding:40px 18px"><p>PsyDev couldn’t load. Please refresh the page.</p></main>';

const VALID_DEPTHS = new Set<WorldDepth>(["glance", "understand", "deeper", "gold"]);

const LegacyAppShell = React.memo(function LegacyAppShell() {
  // The scripts own everything inside #app, so React renders it once and never re-renders it.
  return <div id="app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: sources.loading }} />;
});

function load(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load " + src));
    document.body.appendChild(s);
  });
}

export default function PsyDevApp() {
  const [exhibits, setExhibits] = useState<ExhibitMount[]>([]);

  const syncExhibits = useCallback(() => {
    const appEl = document.getElementById("app");
    if (!appEl) {
      setExhibits([]);
      return;
    }
    const slots = appEl.querySelectorAll<HTMLElement>("[data-psy-exhibit]");
    const termMode: TermMode = window.App?._ux?.mode?.() === "p" ? "p" : "b";
    const next: ExhibitMount[] = [];
    slots.forEach((el) => {
      const kind = el.getAttribute("data-psy-exhibit") === "stage" ? "stage" : "world";
      const id = el.getAttribute("data-id") || "";
      const rawDepth = (el.getAttribute("data-depth") || "glance") as WorldDepth;
      const depth: WorldDepth = VALID_DEPTHS.has(rawDepth) ? rawDepth : "glance";
      if (!id) return;
      next.push({
        key: `${kind}:${id}`,
        kind,
        id,
        depth,
        termMode,
        el,
      });
    });
    setExhibits(next);
  }, []);

  useEffect(() => {
    window.__PSY_REACT_EXHIBITS = REGISTERED_EXHIBITS;
    window.__PSY_PRACTICE_GUIDES = PRACTICE_GUIDES;
    window.__psyReactSync = () => syncExhibits();

    if (window.__psydevBooted) {
      syncExhibits();
      return;
    }
    window.__psydevBooted = true;
    (async () => {
      try {
        const res = await fetch(sources.content);
        if (!res.ok) throw new Error("Could not load " + sources.content);
        const data = document.createElement("script");
        data.type = "application/json";
        data.id = "content";
        data.textContent = await res.text();
        document.body.appendChild(data);
        for (const src of sources.scripts) await load(src);
        // In the single page, the screens script waits for DOMContentLoaded,
        // so add-ons loaded after it are in place before the first render.
        // Here the page has already loaded, so it renders straight away;
        // render once more now that every script is in.
        window.App?.ui?.render?.();
        syncExhibits();
      } catch (err) {
        const el = document.getElementById("app");
        if (el) el.innerHTML = FAILED;
        console.error(err);
      }
    })();

    return () => {
      window.__psyReactSync = undefined;
    };
  }, [syncExhibits]);

  return (
    <>
      <LegacyAppShell />
      {exhibits.map((ex) => {
        const node = renderExhibit(ex.kind, ex.id, ex.depth, ex.termMode);
        if (!node) return null;
        return createPortal(node, ex.el, ex.key);
      })}
    </>
  );
}
