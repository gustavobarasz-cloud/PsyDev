"use client";

import { useEffect } from "react";

/**
 * PsyDev's app logic is three plain browser scripts in /public/js, kept as
 * they were in the original page so behaviour stays identical:
 *   1. psydev-state.js     state, selectors and saving (localStorage)
 *   2. psydev-drawings.js  the orchard, stage drawings and illustrations
 *   3. psydev-ui.js        every screen; renders into #app
 * They must run in this order, once, after the page is in place.
 *
 * All of PsyDev's text (terms, stages, practices, captions) is in
 * /public/data/psydev-content.json. The app reads it from a
 * <script type="application/json" id="content"> element when it boots,
 * as the original single page did, so that element is added first.
 */
const CONTENT = "/data/psydev-content.json";
const SCRIPTS = ["/js/psydev-state.js", "/js/psydev-drawings.js", "/js/psydev-ui.js"];
const LOADING = '<main class="ui-wrap" style="padding:40px 18px"><p>Loading…</p></main>';

declare global {
  interface Window {
    __psydevBooted?: boolean;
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
        const res = await fetch(CONTENT);
        if (!res.ok) throw new Error("Could not load " + CONTENT);
        const data = document.createElement("script");
        data.type = "application/json";
        data.id = "content";
        data.textContent = await res.text();
        document.body.appendChild(data);
        for (const src of SCRIPTS) await load(src);
      } catch (err) {
        const el = document.getElementById("app");
        if (el) el.innerHTML = '<main class="ui-wrap" style="padding:40px 18px"><p>PsyDev couldn’t load. Please refresh the page.</p></main>';
        console.error(err);
      }
    })();
  }, []);

  // The scripts own everything inside #app, so React renders it once and leaves it alone.
  return <div id="app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: LOADING }} />;
}
