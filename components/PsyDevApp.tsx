"use client";

import { useEffect } from "react";
import sources from "@/generated/sources.json";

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

declare global {
  interface Window {
    __psydevBooted?: boolean;
    App?: { ui?: { render?: () => void } };
  }
}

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
  useEffect(() => {
    if (window.__psydevBooted) return;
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
      } catch (err) {
        const el = document.getElementById("app");
        if (el) el.innerHTML = FAILED;
        console.error(err);
      }
    })();
  }, []);

  // The scripts own everything inside #app, so React renders it once and leaves it alone.
  return <div id="app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: sources.loading }} />;
}
