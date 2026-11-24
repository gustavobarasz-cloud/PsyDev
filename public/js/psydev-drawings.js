/* PsyDev drawings, part 1: core, the orchard, and the stage drawings.
   App.viz builds markup (pure strings from content) and mount() adds touch and motion.
   It never reads or changes saved state. Drawing positions live in memory for this visit only. */
(function () {
  "use strict";
  var X = null, R = {}, mem = {}, ticks = [], raf = 0, cleanups = [], page = { kind: "", id: "" };
  var RM = false; try { RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- helpers ---------- */
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function T(x) { return X.pick(x); }
  function plain(x) { /* markdown-lite for captions: terms become their words, no buttons */
    var s = e(flat(T(x)));
    s = s.replace(/\[\[([a-z0-9-]+)\]\]/g, function (m, k) { var t = X.C.terms[k]; return t ? e(T(t)) : k; });
    return s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }
  function flat(v) { return Array.isArray(v) ? v.map(flat).join(" ") : v == null ? "" : typeof v === "object" ? flat(T(v)) : String(v); }
  function txt(x) { return flat(T(x)).replace(/\[\[([a-z0-9-]+)\]\]/g, function (m, k) { var t = X.C.terms[k]; return t ? T(t) : k; }).replace(/\*+/g, ""); }
  function first(x) { var s = txt(x); var m = s.match(/^[^.?!]+[.?!]?/); return (m ? m[0] : s).replace(/[.]$/, ""); }
  function wrap(t, n) { var w = String(t).split(" "), l = [], c = ""; w.forEach(function (x) { if ((c + " " + x).trim().length > n && c) { l.push(c); c = x; } else c = (c + " " + x).trim(); }); if (c) l.push(c); return l; }
  function tx(x, y, t, o) { o = o || {}; var ls = o.lines || [t], lh = o.lh || 13, y0 = y - (ls.length - 1) * lh / 2 * (o.mid ? 1 : 0); return '<text x="' + x + '" y="' + y0 + '" class="' + (o.c || "vz-t") + '" text-anchor="' + (o.a || "middle") + '"' + (o.id ? ' id="' + o.id + '"' : "") + ">" + ls.map(function (s, i) { return '<tspan x="' + x + '" dy="' + (i ? lh : 0) + '">' + e(s) + "</tspan>"; }).join("") + "</text>"; }
  var TAG = { s: '<span class="vz-tag">Source</span>', i: '<span class="vz-tag i">Interpretation</span>', r: '<span class="vz-tag">Research says</span>' };
  function fig(name, arg, svg, cap, foot, extra) {
    return '<figure class="vz vz-' + name + '" data-vz="' + name + '" data-arg="' + e(arg || "") + '">' + (extra && extra.top || "") + svg + (extra && extra.ctl ? '<div class="vz-ctl">' + extra.ctl + "</div>" : "") +
      '<figcaption class="vz-cap" aria-live="polite">' + (cap || "") + "</figcaption>" + (foot ? '<p class="vz-foot">' + foot + "</p>" : "") + "</figure>";
  }
  function btn(act, label, pressed) { return '<button type="button" class="vz-btn" data-vact="' + act + '"' + (pressed != null ? ' aria-pressed="' + !!pressed + '"' : "") + ">" + label + "</button>"; }
  function pt(svg, ev) { var b = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return [vb.x + (ev.clientX - b.left) * vb.width / b.width, vb.y + (ev.clientY - b.top) * vb.height / b.height]; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function addTick(f) { if (RM) return; ticks.push(f); if (!raf) raf = requestAnimationFrame(loop); }
  function loop(t) { if (document.hidden) { raf = requestAnimationFrame(loop); return; } for (var i = 0; i < ticks.length; i++) ticks[i](t); raf = ticks.length ? requestAnimationFrame(loop) : 0; }
  function M(k, d) { if (!(k in mem)) mem[k] = d; return mem[k]; }
  function stage(id) { return X.C.stages.filter(function (s) { return s.id === id; })[0] || (id === "early" ? X.C.earlyStage : undefined); }
  function world(id) { return X.C.worlds.filter(function (w) { return w.id === id; })[0]; }
  function sec(list, h) { return (list || []).filter(function (s) { return txt(s.h).indexOf(h) === 0; })[0]; }
  function ofType(body, t) { return (body || []).filter(function (b) { return b.t === t; }); }
  function drag(el, svg, onMove, onEnd) {
    var on = false;
    el.addEventListener("pointerdown", function (ev) { on = true; try { el.setPointerCapture(ev.pointerId); } catch (x) {} ev.preventDefault(); onMove(pt(svg, ev), true); });
    el.addEventListener("pointermove", function (ev) { if (on) onMove(pt(svg, ev), false); });
    function up() { if (on) { on = false; if (onEnd) onEnd(); } }
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }
  function stageTint(i) { return "var(--t-" + X.C.stages[i].tint + ")"; }

  /* ---------- the ink orchard ---------- */
  var WEATHER = ["clear", "petal wind", "rain", "mist"];
  function inkTree(x, base, i, tint, attrs) {
    var r = rng(i * 97 + 13), top = base - 46, lean = (r() - 0.5) * 8, g = "<g" + (attrs || "") + ">";
    g += '<rect x="' + (x - 24) + '" y="' + (base - 80) + '" width="48" height="84" fill="transparent"/>';
    g += '<path d="M' + x + " " + base + " C" + (x + lean * 0.3) + " " + (base - 16) + " " + (x + lean) + " " + (base - 28) + " " + (x + lean) + " " + top + '" class="vz-trunk" stroke-width="2.6"/>';
    g += '<path d="M' + (x - 0.5) + " " + base + " C" + x + " " + (base - 10) + " " + (x + lean * 0.4) + " " + (base - 16) + " " + (x + lean * 0.5) + " " + (base - 22) + '" class="vz-trunk" stroke-width="5"/>';
    var tips = [];
    for (var k = 0; k < 4; k++) { var t = 0.35 + k * 0.18, sx = x + lean * t, sy = base - 46 * t - 6, dir = k % 2 ? 1 : -1, ex = sx + dir * (12 + r() * 10), ey = sy - 10 - r() * 12; tips.push([ex, ey]); g += '<path d="M' + sx.toFixed(1) + " " + sy.toFixed(1) + " Q" + ((sx + ex) / 2).toFixed(1) + " " + (sy - 2).toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1) + '" class="vz-trunk" stroke-width="1.5"/>'; }
    tips.push([x + lean, top]);
    tips.forEach(function (p) { for (var k = 0; k < 5; k++) g += '<circle cx="' + (p[0] + (r() - 0.5) * 14).toFixed(1) + '" cy="' + (p[1] + (r() - 0.5) * 12).toFixed(1) + '" r="' + (1.8 + r() * 2.4).toFixed(1) + '" fill="' + tint + '" opacity="' + (0.72 + r() * 0.28).toFixed(2) + '"/>'; g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r=".9" class="vz-ink"/>'; });
    return g + "</g>";
  }
  function orchardSvg(o) {
    o = o || {}; var H = o.h || 300, uid = o.uid || "o";
    var rain = "", pet = "", i;
    for (i = 0; i < 30; i++) rain += '<line class="vz-drop" x1="' + (i * 12 + 4) + '" y1="0" x2="' + (i * 12 - 3) + '" y2="18" style="animation-delay:-' + (i * 0.41 % 1).toFixed(2) + 's"/>';
    for (i = 0; i < 14; i++) pet += '<ellipse class="vz-petal" cx="' + (12 + i * 25) + '" cy="0" rx="3.2" ry="1.9" fill="' + stageTint(i % 7) + '" style="animation-delay:-' + (i * 0.9).toFixed(1) + 's"/>';
    var mg = function (id, v) { return '<linearGradient id="' + uid + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(' + v + ')" stop-opacity=".95"/><stop offset="1" style="stop-color:var(' + v + ')" stop-opacity="0"/></linearGradient>'; };
    var s = '<svg class="vz-svg" viewBox="0 0 360 ' + H + '" role="group" aria-label="' + e(o.label || "Ink mountains in mist over an orchard of seven blossoming trees, all one size on one ground line. The weather over them can change; the land does not.") + '"><defs>' +
      '<linearGradient id="' + uid + 'sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--e-sky1)"/><stop offset="1" style="stop-color:var(--e-sky2)"/></linearGradient>' + mg("m1", "--e-m1") + mg("m2", "--e-m2") + mg("m3", "--e-m3") +
      '<radialGradient id="' + uid + 'mi"><stop offset="0" style="stop-color:var(--e-mist)" stop-opacity=".95"/><stop offset=".55" style="stop-color:var(--e-mist)" stop-opacity=".6"/><stop offset="1" style="stop-color:var(--e-mist)" stop-opacity="0"/></radialGradient></defs>' +
      '<g class="vz-sky" data-vact="sky" role="button" tabindex="0" aria-label="The sky. Change the weather">' +
      '<rect width="360" height="' + H + '" fill="url(#' + uid + 'sk)"/><circle cx="262" cy="70" r="20" class="vz-sun"/>' +
      '<path d="M0 150 L30 128 L52 138 L88 96 L118 124 L140 112 L176 132 L210 90 L238 70 L262 104 L300 92 L330 118 L360 104 V220 H0Z" fill="url(#' + uid + 'm1)"/>' +
      '<rect class="vz-mist2 vz-mb" x="-80" y="118" width="320" height="50" fill="url(#' + uid + 'mi)"/>' +
      '<path d="M0 196 L22 170 C34 150 50 140 64 118 C76 138 92 150 112 176 L136 162 L160 182 L196 186 L238 150 C252 132 264 126 280 112 C296 132 316 148 334 166 L360 158 V240 H0Z" fill="url(#' + uid + 'm2)"/>' +
      '<rect class="vz-mist1 vz-mb" x="0" y="160" width="360" height="54" fill="url(#' + uid + 'mi)"/>' +
      '<path d="M0 230 C20 214 34 196 48 188 C58 202 74 216 98 228Z M360 226 C340 210 324 196 306 186 C294 204 278 218 256 230Z" fill="url(#' + uid + 'm3)"/></g>' +
      '<rect class="vz-dim" width="360" height="' + H + '" fill="#1a1f2e"/>' +
      (o.wash ? '<rect class="vz-wash" width="360" height="' + H + '" fill="' + o.wash + '"/>' : "") +
      '<path d="M0 246 C80 240 170 248 250 242 S340 244 360 246 V' + H + ' H0Z" class="vz-ground"/><path d="M0 250 H360" class="vz-gline"/>';
    if (o.roots) s += o.roots;
    var xs = [36, 84, 132, 180, 228, 276, 324];
    var order = o.order || [0, 1, 2, 3, 4, 5, 6];
    order.forEach(function (si, k) {
      var g = X.C.stages[si], a = o.nav ? ' class="vz-tree" role="link" tabindex="0" data-act="nav" data-zoom="1" data-r="stage/' + g.id + '/glance" aria-label="The ' + e(g.name) + '"' : ' class="vz-tree-s" data-i="' + si + '" style="transform:translateX(0)"';
      s += inkTree(xs[k], 250, si, stageTint(si), a);
    });
    s += '<g class="vz-mistA"><rect x="-60" y="130" width="480" height="110" fill="url(#' + uid + 'mi)"/><rect x="-40" y="200" width="440" height="80" fill="url(#' + uid + 'mi)"/></g>' +
      '<g class="vz-rain">' + rain + '</g><g class="vz-petals">' + pet + "</g>" +
      '<g transform="translate(14 14)" class="vz-seal" aria-hidden="true"><rect width="22" height="22" rx="2"/><text x="11" y="16.5" text-anchor="middle" lang="ja">界</text></g>' + (o.over || "") + "</svg>";
    return s;
  }
  function weatherCap(w, o) { return (o && o.capFn) ? o.capFn(w) : "<strong>" + (w === 0 ? "Clear." : w === 1 ? "A petal wind." : w === 2 ? "Rain." : "Mist.") + "</strong> " + ((o && o.cap) || "The weather changed; the mountains and the orchard did not. States pass quickly; ways of making meaning change slowly."); }
  R.orchard = {
    html: function (arg, o) {
      o = o || {}; var key = "orchard:" + (arg || ""), w = M(key, 0);
      var foot = o.foot != null ? o.foot : "Seven trees, one size, one ground line: each its own kind, none higher. The mountains are scenery, not a scale. " + TAG.i;
      return fig("orchard", arg, '<div class="vz-orch w' + w + '">' + orchardSvg({ nav: o.nav, uid: "o" + (arg || "h"), wash: o.wash, label: o.label }) + "</div>",
        "<strong>" + (o.nav ? "Tap the sky" : "Tap the sky") + ".</strong> " + (o.cap || "The weather changes; the mountains and the orchard stay. States pass quickly; ways of making meaning change slowly.") + (o.nav ? " Tap a tree to open that stage." : ""),
        foot, { ctl: btn("sky", "Change the weather: " + WEATHER[w]) });
    },
    mount: function (f, arg) {
      var key = "orchard:" + (arg || ""), box = f.querySelector(".vz-orch"), b = f.querySelector('.vz-ctl [data-vact="sky"]'), cap = f.querySelector(".vz-cap");
      var opt = (R.orchard.opts && R.orchard.opts[arg]) || {};
      f.addEventListener("click", function (ev) {
        if (!ev.target.closest('[data-vact="sky"]')) return;
        var w = mem[key] = (mem[key] + 1) % 4; box.className = "vz-orch w" + w; b.textContent = "Change the weather: " + WEATHER[w];
        cap.innerHTML = weatherCap(w, opt);
      });
    }
  };
  R.orchard.opts = {};

  /* ---------- stage: rings (subject / object) ---------- */
  R.rings = {
    html: function (id) {
      var g = stage(id), v = M("rings:" + id, 0), center = wrap(first(g.glance.cantSee), 12).slice(0, 3);
      var s = '<svg class="vz-svg" viewBox="0 0 360 330" role="group" aria-label="Concentric rings for the ' + e(g.name) + '. Outer ring: what it can look at. Middle ring: what it is inside of. Center: what it cannot yet see, ' + e(first(g.glance.cantSee)) + '. A handle moves the boundary outward.">' +
        '<defs><filter id="vzr' + id + '"><feTurbulence baseFrequency=".04" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="3.5"/></filter></defs>' +
        '<path d="M0 330 L0 296 L40 276 L70 290 L118 250 L150 274 L190 262 L230 284 L268 248 L300 268 L360 254 V330Z" class="vz-faint"/>' +
        '<circle cx="180" cy="160" r="150" class="vz-rH"/><circle cx="180" cy="160" r="112" class="vz-rO" filter="url(#vzr' + id + ')"/><circle cx="180" cy="160" r="72" class="vz-rS" filter="url(#vzr' + id + ')"/><circle cx="180" cy="160" r="30" class="vz-rC"/>' +
        tx(180, 66, "what it can look at", { c: "vz-l" }) + tx(180, 104, "what it is inside of", { c: "vz-l vz-rSl" }) +
        '<text class="vz-rT" x="180" y="' + (164 - (center.length - 1) * 6) + '" text-anchor="middle">' + center.map(function (l, i) { return '<tspan x="180" dy="' + (i ? 12 : 0) + '">' + e(l) + "</tspan>"; }).join("") + "</text>" +
        '<g class="vz-hnd" tabindex="0" role="slider" aria-label="Move the boundary between what it is inside of and what it can look at" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(v * 100) + '"><circle class="hit" r="26"/><circle class="ring" r="10"/></g></svg>';
      return fig("rings", id, s, "", "Drag the handle outward. The rings are this app's drawing of what a way of seeing is inside of and what it can look at; the handle is a design, not a measure. " + TAG.i);
    },
    mount: function (f, id) {
      var g = stage(id), svg = f.querySelector("svg"), C0 = f.querySelector(".vz-rC"), S = f.querySelector(".vz-rS"), Sl = f.querySelector(".vz-rSl"), T0 = f.querySelector(".vz-rT"), hd = f.querySelector(".vz-hnd"), cap = f.querySelector(".vz-cap");
      var touched = false;
      function set(v) {
        v = Math.max(0, Math.min(1, v)); mem["rings:" + id] = v;
        var rb = 30 + v * 40, hx = 180 + rb * 0.7071, hy = 160 - rb * 0.7071;
        C0.setAttribute("r", rb); S.style.opacity = 1 - v * 0.6; Sl.style.opacity = Math.max(0, 1 - v * 1.6);
        hd.setAttribute("transform", "translate(" + hx.toFixed(1) + " " + hy.toFixed(1) + ")"); hd.setAttribute("aria-valuenow", Math.round(v * 100));
        var open = v > 0.5; C0.classList.toggle("open", open); T0.classList.toggle("open", open);
        cap.innerHTML = v < 0.15 ? "<strong>What it can't yet see:</strong> " + plain(g.glance.cantSee) + " " + TAG.s : v > 0.85 ? "<strong>Pulled into view.</strong> What opens the next way of seeing: " + plain(g.glance.next) + " " + TAG.s : "<strong>The boundary is moving.</strong> What was lived inside becomes something to look at.";
      }
      set(mem["rings:" + id]); if (!RM && !touched) hd.classList.add("idle");
      drag(hd, svg, function (p) { touched = true; hd.classList.remove("idle"); set((Math.hypot(p[0] - 180, p[1] - 160) - 30) / 40); });
      hd.addEventListener("keydown", function (ev) { var k = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, Home: -1, End: 1 }[ev.key]; if (k != null) { ev.preventDefault(); hd.classList.remove("idle"); set(mem["rings:" + id] + k); } });
    }
  };

  /* ---------- stage: why it holds (premise loop) ---------- */
  function whySteps(g) { var s = sec(g.understand, "Why it holds"); return s ? ofType(s.body, "steps") : []; }
  R.loop = {
    html: function (id) {
      var g = stage(id), L = whySteps(g)[0].x, n = L.length, P = [];
      for (var i = 0; i < n; i++) { var a = (-90 + i * 360 / n) * Math.PI / 180; P.push([180 + 108 * Math.cos(a), 146 + 104 * Math.sin(a)]); }
      var s = '<svg class="vz-svg" viewBox="0 0 360 296" role="group" aria-label="' + n + ' steps in a closed ring; the last feeds the first. In the middle, ' + e(first(g.glance.cantSee)) + ', which no arrow reaches."><defs><marker id="vza' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="vz-mk"/></marker></defs>';
      for (i = 0; i < n; i++) { var p = P[i], q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], ox = Math.abs(u[0]) * 50 + Math.abs(u[1]) * 22, oy = Math.abs(u[0]) * 18 + Math.abs(u[1]) * 22; s += '<line class="vz-arr" x1="' + (p[0] + u[0] * ox).toFixed(1) + '" y1="' + (p[1] + u[1] * oy).toFixed(1) + '" x2="' + (q[0] - u[0] * ox).toFixed(1) + '" y2="' + (q[1] - u[1] * oy).toFixed(1) + '" marker-end="url(#vza' + id + ')"/>'; }
      s += '<circle cx="180" cy="146" r="34" class="vz-blind"/>' + tx(180, 146, "", { c: "vz-l vz-strong", lines: wrap(first(g.glance.cantSee), 12).slice(0, 3), mid: 1, lh: 12 });
      L.forEach(function (st, i) { var lab = i === n - 1 ? "So: " + txt(st[1]).replace(/\.$/, "").replace(/^\w/, function (m) { return m.toLowerCase(); }) : txt(st[0]), ls = wrap(lab, 16).slice(0, 3), hh = 14 + ls.length * 12; s += '<g class="vz-node" data-vact="node" data-i="' + i + '" role="button" tabindex="0" aria-label="' + e(lab) + '"><rect x="' + (P[i][0] - 56) + '" y="' + (P[i][1] - hh / 2) + '" width="112" height="' + hh + '" rx="3"/>' + tx(P[i][0], P[i][1] + 4 - (ls.length - 1) * 6, "", { lines: ls, lh: 12, c: "vz-nt" }) + "</g>"; });
      s += '<circle class="vz-pulse" r="5" cx="' + P[0][0] + '" cy="' + (P[0][1] + 26) + '"/></svg>';
      return fig("loop", id, s, "From inside, every step makes sense. Tap one.", "The steps are this page's text. Drawing them as a closed ring that never reaches the middle is this app's reading. " + TAG.i);
    },
    mount: function (f, id) {
      var g = stage(id), L = whySteps(g)[0].x, n = L.length, cap = f.querySelector(".vz-cap"), pl = f.querySelector(".vz-pulse"), P = [];
      for (var i = 0; i < n; i++) { var a = (-90 + i * 360 / n) * Math.PI / 180; P.push([180 + 108 * Math.cos(a), 146 + 104 * Math.sin(a)]); }
      f.addEventListener("click", function (ev) { var t = ev.target.closest('[data-vact="node"]'); if (!t) return; var k = +t.getAttribute("data-i"); f.querySelectorAll(".vz-node").forEach(function (x, j) { x.classList.toggle("on", j === k); }); cap.innerHTML = (k === n - 1 ? "<strong>So: " + plain(L[k][1]) + "</strong> The conclusion feeds the first step." : "<strong>" + (k + 1) + ". " + plain(L[k][0]) + ".</strong> " + plain(L[k][1])) + " " + TAG.s; });
      addTick(function (t) { var u = (t / 2600) % n, k = Math.floor(u), fr = u - k, a = P[k], b = P[(k + 1) % n]; pl.setAttribute("cx", (a[0] + (b[0] - a[0]) * fr).toFixed(1)); pl.setAttribute("cy", (a[1] + (b[1] - a[1]) * fr).toFixed(1)); });
    }
  };

  /* ---------- stage: the defense loop ---------- */
  function defenseParts(g) {
    var body = sec(g.understand, "Why it holds").body, idx = -1, n = 0;
    body.forEach(function (b, i) { if (b.t === "steps") { n++; if (n === 2) idx = i; } });
    return { lead: body[idx - 1] && body[idx - 1].t === "p" ? body[idx - 1].x : "", steps: body[idx].x, after: body[idx + 1] && body[idx + 1].t === "p" ? body[idx + 1].x : "" };
  }
  R.defense = {
    html: function (id) {
      var g = stage(id), D = defenseParts(g), X3 = [62, 180, 298];
      var s = '<svg class="vz-svg" viewBox="0 0 360 236" role="group" aria-label="A threat enters three defenses in a row: ' + e(D.steps.map(function (x) { return txt(x[0]); }).join(", ")) + '. A return path restores the starting point. A tray below collects what is set aside."><defs><marker id="vzd' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="vz-mk"/></marker></defs>';
      s += tx(62, 18, "a threat", { c: "vz-l vz-acc" }) + '<line x1="62" y1="24" x2="62" y2="50" class="vz-arr vz-arrA" marker-end="url(#vzd' + id + ')"/>';
      s += '<line x1="114" y1="80" x2="128" y2="80" class="vz-arr vz-dl" marker-end="url(#vzd' + id + ')"/><line x1="232" y1="80" x2="246" y2="80" class="vz-arr vz-dl" marker-end="url(#vzd' + id + ')"/>';
      D.steps.forEach(function (st, i) { var ls = wrap(txt(st[0]), 13).slice(0, 2); s += '<g class="vz-node" data-vact="def" data-i="' + i + '" role="button" tabindex="0" aria-label="' + e(txt(st[0])) + '"><rect x="' + (X3[i] - 52) + '" y="56" width="104" height="48" rx="3"/>' + tx(X3[i], 80 + (ls.length > 1 ? -2 : 4), "", { lines: ls, lh: 12, c: "vz-nt" }) + "</g>"; });
      s += '<path d="M298 104 V140 H62 V110" class="vz-arr vz-dl" fill="none" marker-end="url(#vzd' + id + ')"/>' + tx(180, 134, "restored", { c: "vz-l" });
      s += '<rect x="96" y="160" width="168" height="54" rx="3" class="vz-tray"/>' + tx(180, 178, "set aside", { c: "vz-l" });
      for (var d = 0; d < 8; d++) s += '<circle class="vz-dot" data-d="' + d + '" cx="' + (124 + d * 16) + '" cy="198" r="4.5"/>';
      s += tx(180, 230, "an illustration, not a measure", { c: "vz-l vz-sm" }) + '<circle class="vz-run" r="6" cx="62" cy="24" style="opacity:0"/></svg>';
      return fig("defense", id, s, plain(D.lead) + " " + TAG.s, "The three steps and what they protect are this page's text. The tray and the running pulse are this app's drawing. " + TAG.i, { ctl: btn("threat", "Send a threat") + btn("push", "Push harder · 1 of 3") });
    },
    mount: function (f, id) {
      var g = stage(id), D = defenseParts(g), cap = f.querySelector(".vz-cap"), run = f.querySelector(".vz-run"), st = M("def:" + id, { lap: 0, push: 1, busy: false });
      var dots = f.querySelectorAll(".vz-dot"), pb = f.querySelector('[data-vact="push"]'), tb = f.querySelector('[data-vact="threat"]');
      function paint() { dots.forEach(function (d, i) { d.classList.toggle("on", i < st.lap); }); pb.textContent = "Push harder · " + st.push + " of 3"; f.style.setProperty("--push", st.push); }
      paint();
      var path = [[62, 24], [62, 80], [180, 80], [298, 80], [298, 140], [62, 140], [62, 110]];
      function go() {
        if (st.busy) return; st.busy = true; tb.disabled = true;
        var dur = 2600 / st.push, t0 = null, lens = [], tot = 0;
        for (var i = 1; i < path.length; i++) { var l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); lens.push(l); tot += l; }
        function finish() { run.style.opacity = 0; st.busy = false; tb.disabled = false; st.lap = Math.min(8, st.lap + 1); paint(); cap.innerHTML = plain(D.after) + " " + TAG.s; }
        if (RM) { finish(); return; }
        run.style.opacity = 1;
        function step(t) { if (!t0) t0 = t; var u = Math.min(1, (t - t0) / dur), dist = u * tot, k = 0; while (k < lens.length - 1 && dist > lens[k]) { dist -= lens[k]; k++; } var a = path[k], b = path[k + 1], fr = Math.min(1, dist / lens[k]); run.setAttribute("cx", a[0] + (b[0] - a[0]) * fr); run.setAttribute("cy", a[1] + (b[1] - a[1]) * fr); if (u < 1 && f.isConnected) requestAnimationFrame(step); else finish(); }
        requestAnimationFrame(step);
      }
      f.addEventListener("click", function (ev) {
        var t = ev.target.closest("[data-vact]"); if (!t) return; var a = t.getAttribute("data-vact");
        if (a === "threat") go();
        else if (a === "push") { st.push = st.push % 3 + 1; paint(); cap.innerHTML = "<strong>Pushing harder</strong> makes the loop run faster and thicker, in the same shape. " + plain(D.after) + " " + TAG.s; }
        else if (a === "def") { var k = +t.getAttribute("data-i"), x = D.steps[k]; f.querySelectorAll(".vz-node").forEach(function (n, j) { n.classList.toggle("on", j === k); }); cap.innerHTML = "<strong>" + plain(x[0]) + ".</strong> " + plain(x[1]) + " " + TAG.s; }
      });
    }
  };

  /* ---------- stage: what success hides (veil) ---------- */
  function veilPara(g) { var b = sec(g.understand, "Why it holds"); return b ? ofType(b.body, "p").filter(function (p) { return /^Success can hide/.test(txt(p.x)); })[0] : null; }
  R.veil = {
    html: function (id) {
      var s = '<svg class="vz-svg" viewBox="0 0 360 150" role="group" aria-label="A structure of thin beams, covered by a cloth of wins. Lifting the cloth shows the structure underneath."><g class="vz-beams">';
      for (var i = 0; i < 7; i++) s += '<path d="M' + (40 + i * 47) + ' 130 L' + (60 + i * 40) + ' 40" class="vz-beam"/>';
      s += '<path d="M30 130 H330 M48 86 H316" class="vz-beam"/></g>' + tx(180, 146, "what is underneath", { c: "vz-l vz-sm" }) +
        '<g class="vz-cloth" data-vact="veil" role="button" tabindex="0" aria-label="Lift the cloth"><path d="M20 30 C90 18 270 18 340 30 L344 132 C270 140 90 140 16 132Z"/>' + tx(180, 80, "a good role, a run of wins, a team that carries it", { c: "vz-l vz-onc" }) + "</g></svg>";
      return fig("veil", id, s, "Tap the cloth to lift it.", null);
    },
    mount: function (f, id) {
      var p = veilPara(stage(id)), cap = f.querySelector(".vz-cap"), c = f.querySelector(".vz-cloth"), up = M("veil:" + id, false);
      function set() { c.classList.toggle("up", up); cap.innerHTML = up ? plain(p.x) + " " + TAG.s : "Tap the cloth to lift it."; }
      set(); f.addEventListener("click", function (ev) { if (ev.target.closest('[data-vact="veil"]')) { up = mem["veil:" + id] = !up; set(); } });
    }
  };

  /* ---------- stage: the gap (only where the text describes it) ---------- */
  function gapText(g) { var s = sec(g.understand, "How it makes meaning"); if (!s) return null; var p = ofType(s.body, "p").filter(function (b) { return /lives in a gap/.test(txt(b.x)); })[0]; if (!p) return null; var t = txt(p.x), m = t.match(/forward \(([^)]+)\) and backward \(([^)]+)\)/), a = t.match(/the self as it is/i), b = t.match(/the self as it should be[^.]*/i); return m && a && b ? { p: p.x, fwd: m[1], back: m[2], is: "the self as it is", should: b[0].replace(/^the /i, "the ").replace(/\.$/, "") } : null; }
  R.gap = {
    html: function (id) {
      var G = gapText(stage(id)), sh = wrap(G.should, 30);
      var s = '<svg class="vz-svg" viewBox="0 0 360 200" role="group" aria-label="Two banks: ' + e(G.should) + ' above, ' + e(G.is) + ' below. One arrow points forward, one backward."><defs><marker id="vzg' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="vz-mk"/></marker></defs>' +
        '<rect x="24" y="8" width="312" height="50" rx="3" class="vz-bank"/>' + tx(180, 36, "", { lines: sh, lh: 13, c: "vz-nt", mid: 1 }) +
        '<rect x="24" y="142" width="312" height="50" rx="3" class="vz-bank"/>' + tx(180, 171, G.is, { c: "vz-nt" }) +
        '<g class="vz-gl" data-vact="gap" data-v="f" role="button" tabindex="0" aria-label="Forward"><rect x="30" y="66" width="140" height="70" fill="transparent"/><line x1="70" y1="138" x2="70" y2="62" class="vz-arr vz-thick" marker-end="url(#vzg' + id + ')"/>' + tx(84, 96, "forward", { a: "start", c: "vz-t vz-strong" }) + tx(84, 112, G.fwd, { a: "start", c: "vz-l", lines: wrap(G.fwd, 16), lh: 12 }) + "</g>" +
        '<g class="vz-gl" data-vact="gap" data-v="b" role="button" tabindex="0" aria-label="Backward"><rect x="190" y="66" width="150" height="70" fill="transparent"/><line x1="210" y1="62" x2="210" y2="138" class="vz-arr vz-thick" marker-end="url(#vzg' + id + ')"/>' + tx(224, 96, "backward", { a: "start", c: "vz-t vz-strong" }) + tx(224, 112, G.back, { a: "start", c: "vz-l", lines: wrap(G.back, 16), lh: 12 }) + "</g></svg>";
      return fig("gap", id, s, plain(G.p) + " " + TAG.s, null);
    },
    mount: function (f) { f.addEventListener("click", function (ev) { var t = ev.target.closest('[data-vact="gap"]'); if (!t) return; f.querySelectorAll(".vz-gl").forEach(function (x) { x.classList.toggle("on", x === t); }); }); }
  };

  /* ---------- the lens disc (stage and world tables) ---------- */
  var BODYW = [["head", /head|mind racing|thoughts/i], ["jaw", /jaw|teeth/i], ["throat", /throat|voice/i], ["shoulders", /shoulder/i], ["chest", /chest|heart|breath/i], ["stomach", /stomach|belly|gut/i], ["hands", /hand|fist/i], ["legs", /leg|feet|foot/i]];
  function tableOf(kind, id) { var o = kind === "stage" ? stage(id) : world(id), s = sec(o.understand, "How it lives in you"); return s ? ofType(s.body, "table")[0] : null; }
  R.disc = {
    html: function (arg) {
      var kind = arg.split(":")[0], id = arg.split(":")[1], tb = tableOf(kind, id), rows = tb.rows, n = rows.length, lenses = tb.head.slice(1), lens = M("disc:" + arg, 0);
      var s = '<svg class="vz-svg" viewBox="0 0 360 290" role="group" aria-label="A disc in ' + n + ' parts: ' + e(rows.map(function (r) { return txt(r[0]); }).join(", ")) + (lenses.length > 1 ? ". A lens switch shows each part as " + e(lenses.join(", ")) : "") + '.">';
      for (var i = 0; i < n; i++) {
        var a0 = (-90 + i * 360 / n) * Math.PI / 180, a1 = (-90 + (i + 1) * 360 / n) * Math.PI / 180, am = (a0 + a1) / 2, r = 118;
        var d = "M180 145 L" + (180 + r * Math.cos(a0)).toFixed(1) + " " + (145 + r * Math.sin(a0)).toFixed(1) + " A" + r + " " + r + " 0 " + (a1 - a0 > Math.PI ? 1 : 0) + " 1 " + (180 + r * Math.cos(a1)).toFixed(1) + " " + (145 + r * Math.sin(a1)).toFixed(1) + "Z";
        s += '<g class="vz-q" data-vact="q" data-i="' + i + '" role="button" tabindex="0" aria-label="' + e(txt(rows[i][0])) + '"><path d="' + d + '"/>' + tx(180 + 70 * Math.cos(am), 149 + 70 * Math.sin(am), txt(rows[i][0]), { c: "vz-qt" }) + "</g>";
      }
      s += '<circle cx="180" cy="145" r="28" class="vz-hub"/>' + tx(180, 149, kind === "stage" ? stage(id).name : txt(world(id).name), { c: "vz-l vz-strong" }) + '<circle class="vz-sweep" cx="180" cy="145" r="118"/></svg>';
      var ctl = lenses.length > 1 ? '<div class="vz-seg" role="group" aria-label="Lens">' + lenses.map(function (l, k) { return '<button type="button" data-vact="lens" data-i="' + k + '" aria-pressed="' + (k === lens) + '">' + e(l) + "</button>"; }).join("") + "</div>" : "";
      return fig("disc", arg, s, (lenses.length > 1 ? "Choose a lens, then tap a part." : "Tap a part.") + " " + TAG.s, "The parts are the rows of this page's table. " + TAG.s, { top: ctl, ctl: '<div class="vz-body" hidden></div>' });
    },
    mount: function (f, arg) {
      var kind = arg.split(":")[0], id = arg.split(":")[1], tb = tableOf(kind, id), rows = tb.rows, lenses = tb.head.slice(1), cap = f.querySelector(".vz-cap"), body = f.querySelector(".vz-body"), sel = M("discSel:" + arg, -1);
      function paint() { var L = mem["disc:" + arg]; f.setAttribute("data-lens", L); f.querySelectorAll(".vz-seg button").forEach(function (b, k) { b.setAttribute("aria-pressed", k === L); }); f.querySelectorAll(".vz-q").forEach(function (q, j) { q.classList.toggle("on", j === sel); }); }
      function show(i) {
        sel = mem["discSel:" + arg] = i; var L = mem["disc:" + arg], r = rows[i]; paint();
        cap.innerHTML = "<strong>" + plain(r[0]) + (lenses.length > 1 ? " · " + e(lenses[L]) : "") + ":</strong> " + plain(r[L + 1]) + " " + TAG.s;
        if (/^body$/i.test(txt(r[0])) && kind === "stage") {
          var t = txt(r[L + 1]), hit = BODYW.filter(function (w) { return w[1].test(t); }).map(function (w) { return w[0]; });
          body.hidden = false; body.innerHTML = bodySvg(hit, "The body, with the places this line names marked: " + (hit.length ? hit.join(", ") : "none named")) + '<p class="vz-foot">Marked: the places this line names' + (hit.length ? " (" + hit.join(", ") + ")" : "; this line names no place") + ". Nothing else is implied.</p>";
        } else { body.hidden = true; body.innerHTML = ""; }
      }
      paint(); if (sel >= 0) show(sel);
      f.addEventListener("click", function (ev) {
        var t = ev.target.closest("[data-vact]"); if (!t) return;
        if (t.getAttribute("data-vact") === "lens") { mem["disc:" + arg] = +t.getAttribute("data-i"); var sw = f.querySelector(".vz-sweep"); if (!RM && sw.animate) sw.animate([{ strokeDasharray: "0 760", opacity: 1 }, { strokeDasharray: "742 760", opacity: 1 }, { strokeDasharray: "742 760", opacity: 0 }], { duration: 620 }); if (sel >= 0) show(sel); else { paint(); cap.innerHTML = "<strong>Lens: " + e(lenses[mem["disc:" + arg]]) + ".</strong> Tap a part."; } }
        if (t.getAttribute("data-vact") === "q") show(+t.getAttribute("data-i"));
      });
    }
  };
  function bodySvg(hit, label) {
    var Z = { head: '<circle cx="180" cy="40" r="22"/>', jaw: '<path d="M166 50 Q180 64 194 50"/>', throat: '<rect x="172" y="62" width="16" height="12" rx="4"/>', shoulders: '<path d="M138 86 Q180 70 222 86" stroke-width="10"/>', chest: '<ellipse cx="180" cy="108" rx="24" ry="16"/>', stomach: '<ellipse cx="180" cy="146" rx="20" ry="14"/>', hands: '<circle cx="128" cy="178" r="11"/><circle cx="232" cy="178" r="11"/>', legs: '<path d="M168 196 V262 M192 196 V262" stroke-width="12"/>' };
    var s = '<svg class="vz-svg vz-bodysvg" viewBox="0 0 360 276" role="img" aria-label="' + e(label) + '"><path class="vz-fig" d="M180 64c-22 0-34 10-40 26l-14 82c-2 10 12 13 16 3l12-52v136h16l10-66 10 66h16V123l12 52c4 10 18 7 16-3l-14-82c-6-16-18-26-40-26z"/><circle class="vz-fig" cx="180" cy="40" r="22"/>';
    hit.forEach(function (k) { s += '<g class="vz-zone">' + Z[k] + "</g>"; });
    return s + "</svg>";
  }

  /* ---------- stage: moving in and out (terrain) ---------- */
  function moving(g) { var s = sec(g.understand, "Moving in and out"); return s ? s.body : []; }
  var FALL = /fall(s|ing)? back|under (stress|strain|pressure)|returns? to (earlier|an earlier)/i;
  function terrY(x) { var c = [60, 180, 300], y = 70; c.forEach(function (cx) { var d = (x - cx) / 38; y += 38 * Math.exp(-d * d); }); return y; }
  R.terrain = {
    html: function (id) {
      var i = X.C.stages.map(function (s) { return s.id; }).indexOf(id), g = stage(id), prev = i > 0 ? X.C.stages[i - 1].name : "earlier ways", next = X.C.stages[i + 1] ? X.C.stages[i + 1].name : null, body = moving(g), tilt = FALL.test(JSON.stringify(body.map(function (b) { return T(b.x); })));
      var d = "M0 " + terrY(0).toFixed(1); for (var x = 4; x <= 360; x += 4) d += " L" + x + " " + terrY(x).toFixed(1);
      var s = '<svg class="vz-svg" viewBox="0 30 360 140" role="group" aria-label="A level line with three basins of equal depth: ' + e(prev) + ', the ' + e(g.name) + (next ? ", " + e(next) : ", and no basin drawn after it") + '. A ball moves through them."><g class="vz-tilt">' +
        '<path d="' + d + ' L360 170 L0 170Z" class="vz-land"/><path d="' + d + '" class="vz-ridge"' + (next ? "" : ' style="clip-path:inset(0 22% 0 0)"') + "/>" +
        tx(60, 152, prev, { c: "vz-l" }) + tx(180, 152, "the " + g.name, { c: "vz-l vz-strong" }) + (next ? tx(300, 152, next, { c: "vz-l" }) : tx(300, 152, "no stage drawn", { c: "vz-l vz-sm" })) +
        '<circle class="vz-ball" r="9"/></g></svg>';
      var ctl = '<label class="vz-rl" for="tr-' + id + '">From arriving, to living here, to beginning to leave</label><input id="tr-' + id + '" class="vz-range" type="range" min="0" max="100" value="' + Math.round(M("terr:" + id, 0.5) * 100) + '">' + (tilt ? btn("stress", "Under stress", false) : "");
      return fig("terrain", id, s, "", "Three basins of equal depth on one level line: no basin is higher, and leaving is not climbing. The zone edges and the tilt are this app's design. " + TAG.i, { ctl: ctl });
    },
    mount: function (f, id) {
      var g = stage(id), body = moving(g), ps = ofType(body, "p"), list = ofType(body, "list")[0], next = !!X.C.stages[X.C.stages.map(function (s) { return s.id; }).indexOf(id) + 1];
      var ball = f.querySelector(".vz-ball"), tl = f.querySelector(".vz-tilt"), rg = f.querySelector(".vz-range"), cap = f.querySelector(".vz-cap"), sb = f.querySelector('[data-vact="stress"]'), stress = false;
      var fallP = ps.filter(function (p) { return FALL.test(T(p.x)); })[0];
      function pos(v) { return 96 + v * (next ? 166 : 112); }
      function set(v, quiet) {
        mem["terr:" + id] = v; var x = pos(v); ball.setAttribute("cx", x.toFixed(1)); ball.setAttribute("cy", (terrY(x) - 9).toFixed(1));
        if (quiet) return;
        var z = v < 0.34 ? 0 : v < 0.67 ? 1 : 2;
        cap.innerHTML = "<strong>" + ["Arriving.", "Living here.", "Beginning to leave."][z] + "</strong> " + plain(ps[z] ? ps[z].x : "") + (z === 2 && list ? '<span class="vz-q2">' + list.x.map(function (q) { return plain(q); }).join(" ") + "</span>" : "") + " " + TAG.s;
      }
      set(mem["terr:" + id]);
      rg.addEventListener("input", function () { if (stress) toggleStress(false); set(rg.value / 100); });
      var anim = 0;
      function toggleStress(on) {
        stress = on; if (sb) sb.setAttribute("aria-pressed", on); tl.classList.toggle("on", on);
        if (on) { cap.innerHTML = "<strong>Under stress.</strong> " + plain(fallP.x) + " " + TAG.s; var v0 = mem["terr:" + id], t0 = null; cancelAnimationFrame(anim);
          if (RM) { set(0.02, true); return; }
          var step = function (t) { if (!t0) t0 = t; var u = Math.min(1, (t - t0) / 1200), e2 = 1 - Math.pow(1 - u, 3); set(v0 + (0.02 - v0) * e2, true); if (u < 1 && stress) anim = requestAnimationFrame(step); }; anim = requestAnimationFrame(step);
        } else set(rg.value / 100);
      }
      if (sb) sb.addEventListener("click", function () { toggleStress(!stress); });
    }
  };

  /* ---------- stage: what helps (the bridge with three pillars) ---------- */
  function helps(g) { var s = sec(g.understand, "What helps"); return s ? s.body : []; }
  function noConf(g) { var t = helps(g).map(function (b) { return txt(b.x || ""); }).join(" "); var m = t.match(/[^.]*without confirmation[^.]*\./i); return m ? m[0].trim() : ""; }
  R.pillars = {
    html: function (id) {
      var g = stage(id), P = ofType(helps(g), "steps")[0].x, X3 = [104, 180, 256];
      var s = '<svg class="vz-svg" viewBox="0 0 360 170" role="group" aria-label="A bridge from the near bank, the ' + e(g.name) + "'s own strength, to the far bank, held up by three pillars: " + e(P.map(function (x) { return txt(x[0]); }).join(", ")) + '.">' +
        '<path d="M0 120 L54 76 L54 170 L0 170Z M360 120 L306 76 L306 170 L360 170Z" class="vz-banks"/><path d="M0 150 C120 140 240 160 360 150 V170 H0Z" class="vz-water"/>' +
        '<path class="vz-span" d="M54 76 Q180 76 306 76"/>' + tx(28, 160, "near bank", { c: "vz-l vz-sm" }) + tx(332, 160, "far bank", { c: "vz-l vz-sm" });
      P.forEach(function (p, i) { s += '<g class="vz-pil" data-vact="pil" data-i="' + i + '" role="button" tabindex="0" aria-label="' + e(txt(p[0])) + '"><rect x="' + (X3[i] - 22) + '" y="40" width="44" height="110" fill="transparent"/><rect class="pp" x="' + (X3[i] - 7) + '" y="78" width="14" height="70" rx="2"/>' + tx(X3[i], 58, txt(p[0]), { c: "vz-l vz-strong" }) + "</g>"; });
      s += "</svg>";
      return fig("pillars", id, s, plain(ofType(helps(g), "p")[0].x) + " Tap a pillar. " + TAG.s, null, { ctl: noConf(g) ? btn("noconf", "Take away " + e(txt(P[0][0])), false) : "" });
    },
    mount: function (f, id) {
      var g = stage(id), P = ofType(helps(g), "steps")[0].x, cap = f.querySelector(".vz-cap"), sp = f.querySelector(".vz-span"), nb = f.querySelector('[data-vact="noconf"]'), out = false;
      f.addEventListener("click", function (ev) {
        var t = ev.target.closest("[data-vact]"); if (!t) return; var a = t.getAttribute("data-vact");
        if (a === "pil") { var k = +t.getAttribute("data-i"); f.querySelectorAll(".vz-pil").forEach(function (x, j) { x.classList.toggle("on", j === k); }); cap.innerHTML = "<strong>" + plain(P[k][0]) + ".</strong> " + plain(P[k][1]) + " " + TAG.s; }
        if (a === "noconf") { out = !out; nb.setAttribute("aria-pressed", out); f.querySelector('.vz-pil[data-i="0"]').classList.toggle("gone", out); sp.setAttribute("d", out ? "M54 76 Q110 132 180 96 Q250 76 306 76" : "M54 76 Q180 76 306 76"); cap.innerHTML = out ? "<strong>Without " + plain(P[0][0]) + ",</strong> the span sags. " + e(noConf(g)) + " " + TAG.s : "The bridge stands on all three. " + TAG.s; }
      });
    }
  };

  /* ---------- the seesaw (stage text, and the Hold your ground practice) ---------- */
  function seesawText(list) { var t = (list || []).map(function (b) { return txt(b.x || ""); }).join(" "), m = t.match(/one person ([^;]+); the other ([^.]+)\./i) || t.match(/one person ([^,]+?) while the other ([^,.]+)/i); if (!m) return null; var s1 = t.match(/[^.]*seesaw[^.]*\.[^.]*\./i) || t.match(/[^.]*one person[^.]*\./i); var off = t.match(/The way off[^.]*\.?[^.]*\./); return { a: m[1].trim(), b: m[2].trim(), why: s1 ? s1[0].replace(/^[^A-Za-z“]+/, "").trim() : "", off: off ? off[0].trim() : "" }; }
  R.seesaw = {
    html: function (arg) {
      var Sx = R.seesaw.src(arg); if (!Sx) return "";
      var s = '<svg class="vz-svg" viewBox="0 0 360 150" role="group" aria-label="A seesaw. One end: ' + e(Sx.a) + '. The other end: ' + e(Sx.b) + '."><polygon points="180,112 164,136 196,136" class="vz-fulc"/><g class="vz-board" style="transform-origin:180px 112px"><rect x="30" y="108" width="300" height="8" rx="3" class="vz-plank"/><circle cx="52" cy="96" r="12" class="vz-pa"/><circle cx="308" cy="96" r="12" class="vz-pb"/></g>' +
        tx(60, 30, "", { lines: wrap(Sx.a, 22), lh: 12, c: "vz-l" }) + tx(300, 30, "", { lines: wrap(Sx.b, 22), lh: 12, c: "vz-l" }) + "</svg>";
      return fig("seesaw", arg, s, plain(Sx.why) + " " + TAG.s, null, { ctl: btn("tilt", "Do more on one side") + btn("level", "Do a little less") });
    },
    src: function (arg) { var p = arg.split(":"); if (p[0] === "stage") return seesawText(helps(stage(p[1]))); var pr = X.C.practices.filter(function (x) { return x.id === p[1]; })[0]; return pr ? seesawText(pr.deeper.how.map(function (h) { return { x: h }; })) : null; },
    mount: function (f, arg) {
      var Sx = R.seesaw.src(arg), bd = f.querySelector(".vz-board"), cap = f.querySelector(".vz-cap"), a = M("see:" + arg, 0);
      function set() { bd.style.transform = "rotate(" + (a * 9) + "deg)"; }
      set();
      f.addEventListener("click", function (ev) { var t = ev.target.closest("[data-vact]"); if (!t) return; if (t.getAttribute("data-vact") === "tilt") { a = mem["see:" + arg] = Math.max(-1, a - 1); cap.innerHTML = "<strong>The more one does, the less the other can.</strong> " + plain(Sx.why) + " " + TAG.s; } else { a = mem["see:" + arg] = 0; cap.innerHTML = (Sx.off ? plain(Sx.off) : "Level again.") + " " + TAG.s; } set(); });
    }
  };

  /* ---------- registry API ---------- */
  App.viz = {
    h: { e: e, T: T, plain: plain, txt: txt, first: first, wrap: wrap, tx: tx, TAG: TAG, fig: fig, btn: btn, pt: pt, rng: rng, addTick: addTick, M: M, mem: mem, stage: stage, world: world, sec: sec, ofType: ofType, drag: drag, stageTint: stageTint, inkTree: inkTree, orchardSvg: orchardSvg, bodySvg: bodySvg, RM: function () { return RM; }, cleanup: function (f) { cleanups.push(f); }, gapText: gapText, veilPara: veilPara, whySteps: whySteps, helps: helps, seesawText: seesawText },
    reg: R,
    init: function (ctx) { X = ctx; },
    ctx: function () { return X; },
    html: function (name, arg, o) { try { return R[name] ? R[name].html(arg, o) : ""; } catch (err) { if (window.console) console.warn("PsyDev drawing " + name + " skipped:", err); return ""; } },
    setPage: function (kind, id) { page = { kind: kind, id: id }; },
    unmount: function () { ticks = []; if (raf) cancelAnimationFrame(raf); raf = 0; cleanups.forEach(function (f) { try { f(); } catch (x) {} }); cleanups = []; },
    mount: function (root) {
      root.querySelectorAll("[data-vz]").forEach(function (f) {
        var n = f.getAttribute("data-vz"); try { if (R[n] && R[n].mount) R[n].mount(f, f.getAttribute("data-arg")); } catch (err) { if (window.console) console.warn("PsyDev drawing " + n + " not interactive:", err); }
        f.addEventListener("keydown", function (ev) { var t = ev.target; if ((ev.key === "Enter" || ev.key === " ") && t.getAttribute && t.getAttribute("role") === "button" && t.tagName !== "BUTTON") { ev.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
      });
      root.querySelectorAll('[role="link"][data-act]').forEach(function (t) { t.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }); });
      if (pendingZoom) { var v = root.querySelector("#view"); if (v && !RM) { v.style.transformOrigin = pendingZoom[0] + "px " + pendingZoom[1] + "px"; v.classList.add("vz-zin"); setTimeout(function () { v.classList.remove("vz-zin"); }, 520); } pendingZoom = null; }
    },
    after: function (heading, depth) { try { return R.__after ? R.__after(page, txt(heading), depth) : ""; } catch (err) { if (window.console) console.warn("PsyDev drawing skipped:", err); return ""; } },
    hero: function (kind, id) { try { return R.__hero ? R.__hero(kind, id) : ""; } catch (err) { if (window.console) console.warn("PsyDev drawing skipped:", err); return ""; } }
  };
  /* zoom into what you tapped */
  var pendingZoom = null, zooming = false;
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest && ev.target.closest("[data-zoom]"); if (!t || zooming) return;
    var r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2 + window.scrollY;
    if (RM) return;
    ev.stopPropagation(); ev.preventDefault(); zooming = true;
    var v = document.getElementById("view"); if (v) { v.style.transformOrigin = x + "px " + y + "px"; v.classList.add("vz-zout"); }
    setTimeout(function () { zooming = false; pendingZoom = [window.innerWidth / 2, window.innerHeight / 3]; X.go(t.getAttribute("data-r")); }, 300);
  }, true);
})();

/* PsyDev drawings, part 2: the Ten Worlds, the bridge, Start here, the early self, dignity, practice. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, tx = H.tx, fig = H.fig, btn = H.btn, TAG = H.TAG, plain = H.plain, txt = H.txt, M = H.M, mem = H.mem;
  function C() { return V.ctx().C; }
  function W() { return C().worlds; }
  var WIDX = function (id) { return W().map(function (w) { return w.id; }).indexOf(id); };

  /* ---------- world emblems: one frame, one size, one touch each ---------- */
  var EM = {
    hell: { hint: "Drag the right wall to open a gap.", svg: function () { return '<rect x="40" y="20" width="110" height="170" class="em-wall em-l"/><g class="em-dr" data-vact="em" role="slider" tabindex="0" aria-label="Open a gap" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><rect x="210" y="20" width="110" height="170" class="em-wall em-r"/><rect x="196" y="20" width="30" height="170" fill="transparent"/></g><rect x="150" y="20" width="60" height="170" class="em-light"/><circle cx="180" cy="160" r="8" class="em-fig"/>'; } },
    hunger: { hint: "Tap to fill the bowl.", svg: function () { return '<defs><clipPath id="emb"><path d="M100 100 Q180 210 260 100Z"/></clipPath></defs><g clip-path="url(#emb)"><rect class="em-fill" x="90" y="100" width="180" height="110"/></g><path d="M92 100 Q180 214 268 100" class="em-ink" fill="none"/><path d="M84 100 H276" class="em-ink"/><g data-vact="em" role="button" tabindex="0" aria-label="Fill the bowl"><rect x="60" y="20" width="240" height="180" fill="transparent"/></g><path d="M180 196 l-3 10 h6z" class="em-drip"/>'; } },
    animality: { hint: "Tap to pause and widen the view.", svg: function () { return '<path d="M30 110 H330" class="em-line"/><rect class="em-win" x="160" y="60" width="40" height="100" rx="2"/><path d="M180 70 V150" class="em-ink em-now"/><text x="180" y="186" text-anchor="middle" class="vz-l">now</text><g data-vact="em" role="button" tabindex="0" aria-label="Pause and widen the view"><rect x="20" y="20" width="320" height="180" fill="transparent"/></g>'; } },
    anger: { hint: "Tap to stop measuring.", svg: function () { return '<path d="M40 180 H320" class="em-line"/><rect class="em-col em-a" x="120" y="80" width="34" height="100"/><rect class="em-col em-b" x="206" y="80" width="34" height="100"/><path class="em-ruler" d="M180 30 V180 M174 60 H186 M174 90 H186 M174 120 H186 M174 150 H186"/><g data-vact="em" role="button" tabindex="0" aria-label="Stop measuring"><rect x="20" y="20" width="320" height="180" fill="transparent"/></g>'; } },
    humanity: { hint: "Tap to nudge it; watch it settle.", svg: function () { return '<g class="em-lv" style="transform-origin:180px 120px"><rect x="70" y="104" width="220" height="32" rx="16" class="em-tube"/><path d="M168 104 V136 M192 104 V136" class="em-ink"/><circle class="em-bub" cx="180" cy="120" r="10"/></g><path d="M180 136 l-24 46 h48z" class="em-stand"/><g data-vact="em" role="button" tabindex="0" aria-label="Nudge the level"><rect x="20" y="20" width="320" height="180" fill="transparent"/></g>'; } },
    heaven: { hint: "Tap to let it bloom.", svg: function () { var p = ""; for (var i = 0; i < 8; i++) p += '<ellipse class="em-pet" cx="180" cy="80" rx="14" ry="34" transform="rotate(' + (i * 45) + ' 180 112)"/>'; return '<path d="M180 200 Q174 160 180 126" class="em-ink" fill="none"/><g class="em-bloom" style="transform-origin:180px 112px">' + p + '</g><circle cx="180" cy="112" r="9" class="em-core"/><g data-vact="em" role="button" tabindex="0" aria-label="Let it bloom"><rect x="20" y="20" width="320" height="180" fill="transparent"/></g>'; } },
    learning: { hint: "Tap to add a voice to learn from.", svg: function () { return '<g class="em-src"></g><circle cx="180" cy="120" r="14" class="em-core"/><g data-vact="em" role="button" tabindex="0" aria-label="Add a source"><rect x="20" y="20" width="320" height="180" fill="transparent"/></g>'; } },
    realization: { hint: "Tap to see the connections light from within.", svg: function () { var r = H.rng(7), d = ""; for (var i = 0; i < 14; i++) d += '<circle class="em-pt" cx="' + (60 + r() * 240).toFixed(0) + '" cy="' + (40 + r() * 150).toFixed(0) + '" r="4"/>'; return '<g class="em-links"></g>' + d + '<g data-vact="em" role="button" tabindex="0" aria-label="See the connections"><rect x="20" y="20" width="320" height="180" fill="transparent"/></g>'; } },
    bodhisattva: { hint: "Tap to reach toward the other.", svg: function () { return '<circle cx="100" cy="150" r="14" class="em-fig2"/><circle cx="260" cy="150" r="14" class="em-other"/><path class="em-arc" d="M112 140 Q180 40 248 140" pathLength="100"/><g data-vact="em" role="button" tabindex="0" aria-label="Reach toward the other"><rect x="20" y="20" width="320" height="180" fill="transparent"/></g>'; } },
    buddhahood: { hint: "Tap to see what the circle already holds.", svg: function () { var s = '<path class="em-enso" d="M236 64c22 22 26 62 2 88s-70 34-98 10-30-70-6-96 64-28 92-10" pathLength="100"/>'; for (var i = 0; i < 9; i++) { var a = i * 40 * Math.PI / 180; s += '<circle class="em-nine" cx="' + (186 + 40 * Math.cos(a)).toFixed(1) + '" cy="' + (112 + 40 * Math.sin(a)).toFixed(1) + '" r="5"/>'; } return s + '<g data-vact="em" role="button" tabindex="0" aria-label="See what the circle holds"><rect x="20" y="20" width="320" height="180" fill="transparent"/></g>'; } }
  };
  R.emblem = {
    html: function (id) {
      var w = H.world(id), E = EM[id];
      var s = '<svg class="vz-svg vz-em" viewBox="0 0 360 220" role="group" aria-label="' + e(txt(w.name)) + ": " + e(txt(w.glance.line)) + " " + e(E.hint) + '">' + E.svg() + '<text x="340" y="206" text-anchor="end" class="em-k" lang="ja">' + e(w.kanji) + "</text></svg>";
      return fig("emblem", id, '<div class="em-box em-' + id + '">' + s + "</div>", "<strong>" + plain(w.glance.line) + "</strong> " + e(E.hint), "One frame, one size for every world. The picture follows SGI's description; the drawing itself is this app's. " + TAG.i);
    },
    mount: function (f, id) {
      var box = f.querySelector(".em-box"), svg = f.querySelector("svg"), w = H.world(id), cap = f.querySelector(".vz-cap"), RM = H.RM();
      function say(t) { cap.innerHTML = "<strong>" + plain(w.glance.line) + "</strong> " + t; }
      if (id === "hell") {
        var r = f.querySelector(".em-r"), l = f.querySelector(".em-l"), lt = f.querySelector(".em-light"), dr = f.querySelector(".em-dr"), gap = 0, held = false;
        var set = function (g) { gap = Math.max(0, Math.min(1, g)); r.setAttribute("x", 150 + 0 + gap * 80); lt.setAttribute("width", gap * 80); lt.style.opacity = gap; dr.setAttribute("aria-valuenow", Math.round(gap * 100)); };
        var closeT = function () { if (held) return; set(gap - 0.004); };
        r.setAttribute("x", 150); set(0);
        H.drag(dr, svg, function (p) { held = true; set((p[0] - 150) / 80); }, function () { held = false; say(plain(w.chant.hold) + " " + TAG.s); });
        dr.addEventListener("keydown", function (ev) { if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { ev.preventDefault(); set(gap + (ev.key === "ArrowRight" ? 0.2 : -0.2)); say(plain(w.chant.hold) + " " + TAG.s); } });
        H.addTick(closeT);
      } else if (id === "hunger") {
        var fill = f.querySelector(".em-fill"), lv = 0;
        var paint = function () { fill.setAttribute("y", (204 - lv * 104).toFixed(1)); };
        f.addEventListener("click", function (ev) { if (ev.target.closest('[data-vact="em"]')) { lv = Math.min(1, lv + 0.55); paint(); say("It fills, and starts to drain at once. It never stays full. " + TAG.s); } });
        if (RM) { lv = 0.5; paint(); } else H.addTick(function () { lv = Math.max(0, lv - 0.0035); paint(); });
      } else if (id === "animality") {
        var win = f.querySelector(".em-win"), wv = 0;
        var pw = function () { var ww = 40 + wv * 220; win.setAttribute("x", (180 - ww / 2).toFixed(1)); win.setAttribute("width", ww.toFixed(1)); };
        f.addEventListener("click", function (ev) { if (ev.target.closest('[data-vact="em"]')) { wv = 1; pw(); say("A pause widens what you can see beyond this moment. " + TAG.s); } });
        if (!RM) H.addTick(function () { wv = Math.max(0, wv - 0.004); pw(); });
      } else if (id === "anger") {
        var a = f.querySelector(".em-a"), b = f.querySelector(".em-b"), ha = 100, hb = 100, still = false, turn = 0;
        var pa = function () { a.setAttribute("y", 180 - ha); a.setAttribute("height", ha); b.setAttribute("y", 180 - hb); b.setAttribute("height", hb); };
        f.addEventListener("click", function (ev) { if (ev.target.closest('[data-vact="em"]')) { still = !still; if (still) { ha = hb = 100; pa(); } say(still ? "Measuring stops. Both stand at their own height. " + TAG.s : "Each grows to outdo the other. " + TAG.s); } });
        pa(); if (!RM) H.addTick(function () { if (still) return; turn++; if (turn % 90 === 0) { if (ha <= hb) ha = Math.min(150, hb + 12); else hb = Math.min(150, ha + 12); if (ha >= 150 && hb >= 150) { ha = hb = 100; } } var t = turn % 90 / 90; pa(); });
      } else if (id === "humanity") {
        var lvg = f.querySelector(".em-lv"), bub = f.querySelector(".em-bub"), ang = 0, vel = 0;
        f.addEventListener("click", function (ev) { if (ev.target.closest('[data-vact="em"]')) { vel += 1.6; say("Nudged, it wobbles, then settles back to level. " + TAG.s); if (RM) { ang = 0; } } });
        H.addTick(function () { vel += -ang * 0.04; vel *= 0.94; ang += vel; lvg.style.transform = "rotate(" + ang.toFixed(2) + "deg)"; bub.setAttribute("cx", (180 - ang * 9).toFixed(1)); });
      } else if (id === "heaven") {
        var bl = f.querySelector(".em-bloom"), o = 0.15;
        var pb = function () { bl.style.transform = "scale(" + (0.35 + o * 0.65).toFixed(3) + ")"; bl.style.opacity = (0.25 + o * 0.75).toFixed(3); };
        f.addEventListener("click", function (ev) { if (ev.target.closest('[data-vact="em"]')) { o = 1; pb(); say("It opens fully. Then, slowly, it fades: SGI calls this joy “not lasting.” " + TAG.s); } });
        pb(); if (!RM) H.addTick(function () { o = Math.max(0.15, o - 0.0025); pb(); });
      } else if (id === "learning") {
        var g = f.querySelector(".em-src"), n = 0;
        var add = function () { var a2 = (n * 47 % 360) * Math.PI / 180, x = 180 + 130 * Math.cos(a2), y = 120 + 80 * Math.sin(a2); g.insertAdjacentHTML("beforeend", '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" class="em-pt"/><path d="M' + x.toFixed(1) + " " + y.toFixed(1) + ' L180 120" class="em-flow"/>'); n++; };
        add(); add(); add();
        f.addEventListener("click", function (ev) { if (ev.target.closest('[data-vact="em"]') && n < 10) { add(); say("Understanding grows by learning from others. " + TAG.s); } });
      } else if (id === "realization") {
        var pts = [].slice.call(f.querySelectorAll(".em-pt")), lk = f.querySelector(".em-links");
        f.addEventListener("click", function (ev) { if (!ev.target.closest('[data-vact="em"]')) return; var h2 = ""; pts.forEach(function (p, i) { var q = pts[(i * 5 + 3) % pts.length]; h2 += '<line class="em-lk" x1="' + p.getAttribute("cx") + '" y1="' + p.getAttribute("cy") + '" x2="' + q.getAttribute("cx") + '" y2="' + q.getAttribute("cy") + '" style="animation-delay:' + (i * 0.06).toFixed(2) + 's"/>'; }); lk.innerHTML = h2; say("The same points, seen for yourself as connected. " + TAG.s); });
      } else if (id === "bodhisattva") {
        f.addEventListener("click", function (ev) { if (ev.target.closest('[data-vact="em"]')) { box.classList.toggle("on"); say(box.classList.contains("on") ? "Care reaches the other, and acts. " + TAG.s : e(f.querySelector("svg").getAttribute("aria-label").split(": ")[1] || "")); } });
      } else if (id === "buddhahood") {
        f.addEventListener("click", function (ev) { if (ev.target.closest('[data-vact="em"]')) { box.classList.toggle("on"); say(box.classList.contains("on") ? "The nine other worlds were inside the circle all along; nothing was added. " + TAG.s : ""); } });
      }
    }
  };

  /* ---------- One moment holds everything: the 10 × 10 lattice ---------- */
  R.lattice = {
    html: function () {
      var s = '<svg class="vz-svg" viewBox="0 0 360 340" role="group" aria-label="A ten by ten grid. Each row is a world you are in; each column is a world it holds. Every world holds all ten, one hundred in all."><g class="lt-bands"></g>', N = W().map(function (w) { return txt(w.name); });
      for (var j = 0; j < 10; j++) { s += '<text x="74" y="' + (52 + j * 27) + '" text-anchor="end" class="vz-l vz-sm">' + e(N[j]) + "</text>"; for (var i = 0; i < 10; i++) { var x = 92 + i * 26, y = 48 + j * 27; s += (i === j ? '<circle cx="' + x + '" cy="' + y + '" r="8" class="lt-ring"/>' : "") + '<circle class="lt-dot" data-i="' + i + '" data-j="' + j + '" cx="' + x + '" cy="' + y + '" r="4" style="animation-delay:' + (Math.hypot(i - 4.5, j - 4.5) * 0.06).toFixed(2) + 's"/>'; } }
      s += '<g class="lt-rips"></g><rect class="lt-hit" x="76" y="34" width="276" height="280" fill="transparent" data-vact="lt" role="button" tabindex="0" aria-label="Choose a world and the world it holds; arrow keys move"/><text x="92" y="22" class="vz-l vz-sm" text-anchor="start">columns: the world it holds →</text></svg>';
      return fig("lattice", "", s, "", "Every dot is the same size. A faint ring on the diagonal marks a world holding itself. " + TAG.s);
    },
    mount: function (f) {
      var svg = f.querySelector("svg"), N = W().map(function (w) { return txt(w.name); }), cap = f.querySelector(".vz-cap"), sel = M("lt", [8, 0]);
      function set(i, j, rip) {
        sel[0] = i; sel[1] = j;
        f.querySelector(".lt-bands").innerHTML = '<rect x="' + (92 + i * 26 - 11) + '" y="34" width="22" height="276" rx="11" class="lt-band"/><rect x="78" y="' + (48 + j * 27 - 12) + '" width="270" height="24" rx="12" class="lt-band"/>';
        f.querySelectorAll(".lt-dot").forEach(function (c) { var ci = +c.getAttribute("data-i"), cj = +c.getAttribute("data-j"); c.classList.toggle("rc", ci === i || cj === j); c.classList.toggle("sel", ci === i && cj === j); });
        cap.innerHTML = i === j ? "<strong>" + e(N[j]) + " holds itself,</strong> and nine more besides. " + TAG.s : "<strong>Within " + e(N[j]) + ", " + e(N[i]) + " is there too,</strong> as a potential. One moment holds all ten. " + TAG.s;
        if (rip && !H.RM()) { var g = f.querySelector(".lt-rips"); g.insertAdjacentHTML("beforeend", '<circle class="lt-rip" cx="' + (92 + i * 26) + '" cy="' + (48 + j * 27) + '" r="6"/>'); setTimeout(function () { if (g.firstChild) g.removeChild(g.firstChild); }, 850); }
      }
      set(sel[0], sel[1], false);
      var hit = f.querySelector(".lt-hit");
      hit.addEventListener("click", function (ev) { var p = H.pt(svg, ev); var i = Math.round((p[0] - 92) / 26), j = Math.round((p[1] - 48) / 27); if (i >= 0 && i < 10 && j >= 0 && j < 10) set(i, j, true); });
      hit.addEventListener("keydown", function (ev) { var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (d) { ev.preventDefault(); set((sel[0] + d[0] + 10) % 10, (sel[1] + d[1] + 10) % 10, true); } });
    }
  };

  /* ---------- A lean, not a box: the marble on a spring ---------- */
  var CX = 180, CY = 158, RR = 100;
  function ang(i) { return (-90 + i * 36) * Math.PI / 180; }
  function rp(a, r) { r = r == null ? RR : r; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }
  R.marble = {
    html: function () {
      var N = W().map(function (w) { return txt(w.name); }), s = '<svg class="vz-svg" viewBox="0 0 360 320" role="group" aria-label="The ten worlds, equal circles in a ring. A marble rests at an example lean on a spring. Drag it to any world; let go and it springs back. A pool grows wherever it spends time."><circle cx="' + CX + '" cy="' + CY + '" r="' + RR + '" class="mb-track"/><g class="mb-pool"></g>';
      N.forEach(function (n, i) { var p = rp(ang(i)), q = rp(ang(i), RR + 30); s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="12" class="mb-w"/><text x="' + q[0].toFixed(1) + '" y="' + (q[1] + 4).toFixed(1) + '" text-anchor="middle" class="vz-l">' + e(n) + "</text>"; });
      s += '<path class="mb-spring"/><circle class="mb-anchor" r="4"/><circle class="mb-ball" r="14" tabindex="0" role="slider" aria-label="A moment. Left and right arrows move it between worlds" aria-valuemin="0" aria-valuemax="9"/><text x="' + CX + '" y="' + (CY - 4) + '" text-anchor="middle" class="vz-l mb-l1">example lean</text><text x="' + CX + '" y="' + (CY + 14) + '" text-anchor="middle" class="vz-t vz-strong mb-l2"></text></svg>';
      return fig("marble", "", s, "<strong>Drag the marble</strong> to any world, then let go.", "The lean shown is an example, not anyone's. The spring pictures SGI's “spring back”; the pool pictures the research idea of a shape of many moments. " + TAG.i, { ctl: btn("lean", "Move the lean") + btn("clear", "Clear the pool") });
    },
    mount: function (f) {
      var N = W().map(function (w) { return txt(w.name); }), svg = f.querySelector("svg"), mb = f.querySelector(".mb-ball"), sp = f.querySelector(".mb-spring"), an = f.querySelector(".mb-anchor"), pool = f.querySelector(".mb-pool"), l1 = f.querySelector(".mb-l1"), l2 = f.querySelector(".mb-l2"), cap = f.querySelector(".vz-cap");
      var st = M("marble", { lean: 4, a: ang(4), v: 0, bins: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }), dragOn = false, last = 0;
      var near = function (a) { var k = Math.round(((a * 180 / Math.PI) + 90) / 36); return ((k % 10) + 10) % 10; };
      function draw() {
        var p = rp(st.a), q = rp(ang(st.lean), RR - 36); mb.setAttribute("cx", p[0].toFixed(1)); mb.setAttribute("cy", p[1].toFixed(1)); an.setAttribute("cx", q[0].toFixed(1)); an.setAttribute("cy", q[1].toFixed(1)); mb.setAttribute("aria-valuenow", near(st.a)); mb.setAttribute("aria-valuetext", N[near(st.a)]);
        var d = "M" + q[0].toFixed(1) + " " + q[1].toFixed(1); for (var k = 1; k <= 14; k++) { var fr = k / 14, px = q[0] + (p[0] - q[0]) * fr, py = q[1] + (p[1] - q[1]) * fr, ox = -(p[1] - q[1]), oy = p[0] - q[0], L = Math.hypot(ox, oy) || 1, w2 = (k % 2 ? 5 : -5) * (k < 14 ? 1 : 0); d += " L" + (px + ox / L * w2).toFixed(1) + " " + (py + oy / L * w2).toFixed(1); }
        sp.setAttribute("d", d);
        var tot = st.bins.reduce(function (a, b) { return a + b; }, 0) || 1;
        pool.innerHTML = st.bins.map(function (b, i) { var r = Math.sqrt(b / tot) * 44; if (r < 1) return ""; var c = rp(ang(i), RR - 4); return '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="' + r.toFixed(1) + '" class="mb-water"/>'; }).join("");
        l1.textContent = dragOn ? "a moment in" : "example lean"; l2.textContent = N[dragOn ? near(st.a) : st.lean];
      }
      function tick(ts) { var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; if (!dragOn) { var df = Math.atan2(Math.sin(ang(st.lean) - st.a), Math.cos(ang(st.lean) - st.a)); st.v += df * 28 * dt; st.v *= Math.pow(0.06, dt); st.a += st.v * dt; } st.bins[near(st.a)] += dt; draw(); }
      if (!st.bins.some(function (b) { return b; })) st.bins[st.lean] = 1;
      draw(); H.addTick(tick);
      var back = "<strong>It springs back.</strong> Stretched by events, a life tends to return to its lean. Even then, all ten worlds stay possible. " + TAG.s;
      H.drag(mb, svg, function (p) { dragOn = true; st.a = Math.atan2(p[1] - CY, p[0] - CX); if (H.RM()) { st.bins[near(st.a)] += 0.3; draw(); } }, function () { dragOn = false; st.v = 0; cap.innerHTML = back; if (H.RM()) { st.a = ang(st.lean); draw(); } });
      mb.addEventListener("keydown", function (ev) { var k = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (k) { ev.preventDefault(); st.a += k * 36 * Math.PI / 180; st.v = 0; st.bins[near(st.a)] += 0.3; cap.innerHTML = back; if (H.RM()) { draw(); setTimeout(function () { st.a = ang(st.lean); draw(); }, 700); } } });
      f.addEventListener("click", function (ev) { var t = ev.target.closest("[data-vact]"); if (!t) return; if (t.getAttribute("data-vact") === "lean") { st.lean = (st.lean + 3) % 10; cap.innerHTML = "<strong>A changed tendency is a new center,</strong> not an escape from the rest of life. " + TAG.s; } else st.bins = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; if (H.RM()) { st.a = ang(st.lean); } draw(); });
    }
  };

  /* ---------- How states become habits: the groove ---------- */
  R.groove = {
    html: function () {
      var s = '<svg class="vz-svg" viewBox="0 0 360 150" role="group" aria-label="A stretch of ground with a shallow groove. Repeating a moment deepens it a little each time, less and less."><path class="gr-land"/><path class="gr-line"/><circle class="gr-ball" r="8"/>' + tx(180, 144, "", { c: "vz-l vz-sm gr-n" }) + "</svg>";
      return fig("groove", "", s, "<strong>Repeat a moment.</strong> Small repeats shape a groove, slowly.", "Each repeat deepens the groove less than the last, and it never becomes a pit: the research describes slow, modest change. The groove is this app's picture. " + TAG.i, { ctl: btn("rep", "Repeat this moment") + btn("reset", "Smooth it out") });
    },
    mount: function (f) {
      var st = M("groove", { n: 0 }), land = f.querySelector(".gr-land"), line = f.querySelector(".gr-line"), ball = f.querySelector(".gr-ball"), lab = f.querySelector(".gr-n"), cap = f.querySelector(".vz-cap"), cur = 0;
      function depth(n) { return 36 * (1 - Math.pow(0.82, n)); }
      function draw(dp) { var d = ""; for (var x = 0; x <= 360; x += 6) { var u = (x - 180) / 42, y = 70 + dp * Math.exp(-u * u); d += (x ? " L" : "M") + x + " " + y.toFixed(1); } line.setAttribute("d", d); land.setAttribute("d", d + " L360 150 L0 150Z"); ball.setAttribute("cx", 180); ball.setAttribute("cy", (62 + dp).toFixed(1)); lab.textContent = st.n ? st.n + (st.n === 1 ? " repeat" : " repeats") : ""; }
      cur = depth(st.n); draw(cur);
      function anim(to) { if (H.RM()) { cur = to; draw(cur); return; } var from = cur, t0 = null; function s2(t) { if (!t0) t0 = t; var u = Math.min(1, (t - t0) / 500); cur = from + (to - from) * (1 - Math.pow(1 - u, 3)); draw(cur); if (u < 1) requestAnimationFrame(s2); } requestAnimationFrame(s2); }
      f.addEventListener("click", function (ev) { var t = ev.target.closest("[data-vact]"); if (!t) return; if (t.getAttribute("data-vact") === "rep") { st.n++; cap.innerHTML = st.n < 6 ? "<strong>A little deeper.</strong> Small links between situations and actions slowly merge into broader habits. " + TAG.r : "<strong>Hardly deeper now.</strong> Change is real, and modest. " + TAG.r; } else { st.n = 0; cap.innerHTML = "Smooth again. Grooves can be reshaped by repeating something else. " + TAG.i; } anim(depth(st.n)); });
    }
  };

  /* ---------- Psychology fit: two circles per idea ---------- */
  function fitTable(id) { var w = H.world(id), i = -1; w.deeper.forEach(function (b, k) { if (b.t === "h" && /fits/.test(txt(b.x))) i = k; }); return i >= 0 ? w.deeper.slice(i).filter(function (b) { return b.t === "table"; })[0] : null; }
  var FITD = { resembles: 46, partial: 84, "does not fit": 128, differs: 128, partly: 84 };
  R.fit = {
    html: function (id) {
      var tb = fitTable(id), w = H.world(id);
      var s = '<svg class="vz-svg" viewBox="0 0 360 170" role="group" aria-label="Two circles: SGI\'s ' + e(txt(w.name)) + ' and a psychology idea. How much they overlap shows the fit word for the idea you choose."><circle class="ft-a" cx="130" cy="84" r="66"/><circle class="ft-b" cx="176" cy="84" r="66"/>' + tx(96, 20, "SGI's " + txt(w.name), { c: "vz-l vz-strong" }) + tx(260, 20, "a psychology idea", { c: "vz-l ft-bl" }) + tx(180, 164, "", { c: "vz-l vz-strong ft-w" }) + "</svg>";
      var ctl = '<div class="vz-chips" role="group" aria-label="Ideas">' + tb.rows.map(function (r, k) { return '<button type="button" class="vz-chip" data-vact="fit" data-i="' + k + '">' + e(txt(r[0])) + "</button>"; }).join("") + "</div>";
      return fig("fit", id, s, "Choose an idea.", "The fit words are this app's judgment, shown in the table below. " + TAG.i, { top: ctl });
    },
    mount: function (f, id) {
      var tb = fitTable(id), b = f.querySelector(".ft-b"), wl = f.querySelector(".ft-w"), bl = f.querySelector(".ft-bl"), cap = f.querySelector(".vz-cap");
      f.addEventListener("click", function (ev) { var t = ev.target.closest('[data-vact="fit"]'); if (!t) return; var r = tb.rows[+t.getAttribute("data-i")], fw = txt(r[1]).toLowerCase(), dx = FITD[fw] || 84; f.querySelectorAll(".vz-chip").forEach(function (c) { c.setAttribute("aria-pressed", c === t); }); b.setAttribute("cx", 130 + dx); bl.textContent = txt(r[0]).slice(0, 34); wl.textContent = txt(r[1]); cap.innerHTML = "<strong>" + plain(r[0]) + ": " + plain(r[1]) + ".</strong> Where it breaks: " + plain(r[2]) + " " + TAG.i; });
    }
  };

  /* ---------- Buddhahood within it (and the nine worlds within Buddhahood) ---------- */
  R.within = {
    html: function (id) {
      var w = H.world(id), nine = id === "buddhahood", s = '<svg class="vz-svg" viewBox="0 0 360 170" role="group" aria-label="' + (nine ? "A circle that already holds nine small marks, one for each other world." : "The world of " + e(txt(w.name)) + ", with a circle of Buddhahood inside it that is already there.") + '"><g data-vact="wi" role="button" tabindex="0" aria-label="Look closer"><rect x="60" y="0" width="240" height="170" fill="transparent"/><circle cx="180" cy="85" r="70" class="wi-outer"/>' + tx(180, 34, txt(w.name), { c: "vz-l" }) +
        '<path class="wi-enso" d="M212 66c12 12 14 34 1 48s-38 18-53 5-16-38-3-52 34-15 50-5" pathLength="100"/>';
      if (nine) for (var i = 0; i < 9; i++) { var a = i * 40 * Math.PI / 180; s += '<circle class="wi-nine" cx="' + (184 + 22 * Math.cos(a)).toFixed(1) + '" cy="' + (92 + 22 * Math.sin(a)).toFixed(1) + '" r="3.4"/>'; }
      s += "</g></svg>";
      return fig("within", id, s, "Tap to look closer.", null);
    },
    mount: function (f, id) { var cap = f.querySelector(".vz-cap"); f.addEventListener("click", function (ev) { if (!ev.target.closest('[data-vact="wi"]')) return; f.classList.toggle("on"); cap.innerHTML = f.classList.contains("on") ? (id === "buddhahood" ? "<strong>The nine worlds are within it.</strong> Buddhahood does not leave the rest of life behind. " : "<strong>It was already there.</strong> Revealed, not added: each world holds Buddhahood. ") + TAG.s : "Tap to look closer."; }); }
  };

  /* ---------- the Weather and climate bridge page: sky and land tied by threads ---------- */
  var ROPE = [[["learning", "realization"], ["expert", "achiever"]], [["bodhisattva"], ["strategist", "construct-aware", "unitive"]], [["buddhahood"], ["unitive"]]];
  function bridgeTables() { return H.ofType(C().bridge.body, "table"); }
  function wpos(i) { var a = (-90 + i * 36) * Math.PI / 180; return [180 + 120 * Math.cos(a), 66 + 34 * Math.sin(a)]; }
  R.threads = {
    html: function () {
      var tb = bridgeTables(), con = tb[0].rows, fal = tb[1].rows, sx = [36, 84, 132, 180, 228, 276, 324], sid = C().stages.map(function (s) { return s.id; });
      var s = '<svg class="vz-svg" viewBox="0 0 360 330" role="group" aria-label="The Ten Worlds as a ring of ten in the sky, the seven stages as trees on the land. Four threads tie the whole sky to the whole land: likenesses of form. Three dashed ropes join particular worlds to particular stages; each breaks when tested.">' +
        '<defs><linearGradient id="thsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--e-sky1)"/><stop offset="1" style="stop-color:var(--e-sky2)"/></linearGradient></defs><rect width="360" height="330" fill="url(#thsk)"/><path d="M0 214 L40 190 L72 204 L118 168 L150 192 L196 176 L236 196 L270 166 L306 186 L360 172 V250 H0Z" class="vz-faint"/><path d="M0 246 C80 240 170 248 250 242 S340 244 360 246 V330 H0Z" class="vz-ground"/>';
      W().forEach(function (w, i) { var p = wpos(i); s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="10" class="th-w"/><text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" text-anchor="middle" class="th-k" lang="ja">' + e(w.kanji.charAt(0)) + "</text>"; });
      s += tx(180, 16, "the Ten Worlds: moments", { c: "vz-l vz-strong" }) + tx(180, 318, "the stages: slow structure", { c: "vz-l vz-onc" });
      C().stages.forEach(function (g, i) { s += H.inkTree(sx[i], 262, i, H.stageTint(i), ' class="vz-tree-s"'); });
      [60, 140, 220, 300].forEach(function (x, i) { s += '<g class="th-t" data-vact="con" data-i="' + i + '" role="button" tabindex="0" aria-label="Likeness ' + (i + 1) + ": " + e(txt(con[i][0])) + '"><path d="M' + x + " 136 C" + (x - 14) + " 170 " + (x + 14) + " 196 " + x + ' 214" class="th-line"/><rect x="' + (x - 16) + '" y="134" width="32" height="84" fill="transparent"/><circle cx="' + x + '" cy="176" r="11" class="th-knot"/><text x="' + x + '" y="180" text-anchor="middle" class="th-n">' + (i + 1) + "</text></g>"; });
      fal.forEach(function (r, k) { var R2 = ROPE[k], lines = ""; R2[0].forEach(function (wid) { R2[1].forEach(function (gid) { var p = wpos(WIDX(wid)), x2 = sx[sid.indexOf(gid)]; var mx = (p[0] + x2) / 2, my = (p[1] + 222) / 2; lines += '<g class="th-half l" style="transform-origin:' + mx.toFixed(0) + "px " + my.toFixed(0) + 'px"><path d="M' + p[0].toFixed(1) + " " + (p[1] + 10).toFixed(1) + " L" + mx.toFixed(1) + " " + my.toFixed(1) + '" class="th-rope"/></g><g class="th-half r" style="transform-origin:' + mx.toFixed(0) + "px " + my.toFixed(0) + 'px"><path d="M' + mx.toFixed(1) + " " + my.toFixed(1) + " L" + x2 + ' 222" class="th-rope"/></g><path d="M' + p[0].toFixed(1) + " " + p[1].toFixed(1) + " L" + x2 + ' 222" stroke="transparent" stroke-width="16"/>'; }); });
        s += '<g class="th-r" data-vact="rope" data-i="' + k + '" role="button" tabindex="0" aria-label="Tempting match: ' + e(txt(r[0])) + '. Test it">' + lines + "</g>"; });
      s += "</svg>";
      return fig("threads", "", s, "<strong>Four threads</strong> tie the whole sky to the whole land: likenesses of form, layer to layer. Tap a thread. Then test a dashed rope: each claims one world equals a stage.", "Every link on this page is this app's interpretation; neither SGI nor the stage researchers draw them. " + TAG.i, { ctl: btn("mend", "Mend the ropes") });
    },
    mount: function (f) {
      var tb = bridgeTables(), con = tb[0].rows, fal = tb[1].rows, cap = f.querySelector(".vz-cap");
      f.addEventListener("click", function (ev) {
        var t = ev.target.closest("[data-vact]"); if (!t) return; var a = t.getAttribute("data-vact"), k = +t.getAttribute("data-i");
        if (a === "con") { f.querySelectorAll(".th-t").forEach(function (x, j) { x.classList.toggle("on", j === k); }); cap.innerHTML = "<strong>" + (k + 1) + ". " + plain(con[k][0]) + ".</strong> " + plain(con[k][1]) + " " + TAG.i; }
        if (a === "rope") { t.classList.add("snap"); cap.innerHTML = "<strong>It breaks: " + plain(fal[k][0]) + ".</strong> " + plain(fal[k][1]) + " " + TAG.i; }
        if (a === "mend") { f.querySelectorAll(".th-r").forEach(function (x) { x.classList.remove("snap"); }); cap.innerHTML = "The ropes are back, untested."; }
      });
    }
  };

  /* ---------- Start here screens ---------- */
  function pfig(id, x, y, w, ht, attrs) {
    return '<g class="vz-pt"' + (attrs || "") + '><image class="o4-dy" href="img/st-' + id + '.webp" x="' + x + '" y="' + y + '" width="' + w + '" height="' + ht + '" preserveAspectRatio="xMidYMax meet"/><image class="o4-nt" href="img/st-' + id + '-n.webp" x="' + x + '" y="' + y + '" width="' + w + '" height="' + ht + '" preserveAspectRatio="xMidYMax meet"/></g>';
  }
  R.sheets = {
    html: function () {
      var s = '<svg class="vz-svg" viewBox="0 0 360 240" role="group" aria-label="Two translucent sheets: one with the ten worlds as a ring, one with seven trees. Drag the top sheet to lift it apart and lay it back."><g class="sh-b"><rect x="96" y="120" width="250" height="116" rx="4" class="sh-sheet"/>' + tx(221, 136, "stages: slow ways of making meaning", { c: "vz-l" });
      for (var i = 0; i < 7; i++) s += pfig(C().stages[i].id, 107 + i * 33, 160, 30, 66);
      s += '</g><g class="sh-a" tabindex="0" role="slider" aria-label="Lift the top sheet" aria-valuemin="0" aria-valuemax="100"><rect x="14" y="6" width="230" height="108" rx="4" class="sh-sheet sh-top"/>';
      for (i = 0; i < 10; i++) { var a = (-90 + i * 36) * Math.PI / 180; s += '<circle cx="' + (129 + 74 * Math.cos(a)).toFixed(1) + '" cy="' + (60 + 38 * Math.sin(a)).toFixed(1) + '" r="7" class="th-w"/>'; }
      s += tx(129, 64, "Ten Worlds: moments", { c: "vz-l vz-strong" }) + "</g></svg>";
      return fig("sheets", "", s, "<strong>Drag the top sheet.</strong> Two separate maps, which you can lay over each other.", "Two maps, kept separate. Laying them together is a way of reading, not a claim they are one map. " + TAG.i);
    },
    mount: function (f) {
      var svg = f.querySelector("svg"), a = f.querySelector(".sh-a"), o = M("sheets", 1), start = null;
      function set(v) { o = mem.sheets = Math.max(0, Math.min(1, v)); a.setAttribute("transform", "translate(" + ((1 - o) * 96).toFixed(1) + " " + ((1 - o) * 120).toFixed(1) + ")"); a.setAttribute("aria-valuenow", Math.round(o * 100)); }
      set(o);
      H.drag(a, svg, function (p, first) { if (first) start = [p[0], o]; set(start[1] + (start[0] - p[0]) / 90); });
      a.addEventListener("keydown", function (ev) { var k = { ArrowLeft: 0.2, ArrowRight: -0.2 }[ev.key]; if (k) { ev.preventDefault(); set(o + k); } });
    }
  };
  R.braid = {
    html: function () {
      var d1 = "", d2 = ""; for (var x = 0; x <= 360; x += 6) { var y1 = 70 + 34 * Math.sin(x / 34), y2 = 70 - 34 * Math.sin(x / 34); d1 += (x ? " L" : "M") + x + " " + y1.toFixed(1); d2 += (x ? " L" : "M") + x + " " + y2.toFixed(1); }
      var s = '<svg class="vz-svg" viewBox="0 0 360 150" role="group" aria-label="Two strands, SGI teaching and psychological research, braided together. Where they cross is the app\'s own reading."><g data-vact="br" data-v="a" role="button" tabindex="0" aria-label="The SGI strand"><path d="' + d1 + '" class="br-a"/><path d="' + d1 + '" stroke="transparent" stroke-width="18" fill="none"/></g><g data-vact="br" data-v="b" role="button" tabindex="0" aria-label="The research strand"><path d="' + d2 + '" class="br-b"/><path d="' + d2 + '" stroke="transparent" stroke-width="18" fill="none"/></g>';
      for (var k = 0; k < 4; k++) { var cx = 34 * Math.PI * k + 34 * Math.PI / 2 - 0; cx = 53.4 + k * 106.8; s += '<g data-vact="br" data-v="x" role="button" tabindex="0" aria-label="A crossing"><circle cx="' + (k * 106.8).toFixed(1) + '" cy="70" r="9" class="br-x"/></g>'; }
      s += tx(60, 134, "SGI teaching", { c: "vz-l br-al" }) + tx(290, 134, "research", { c: "vz-l br-bl" }) + "</svg>";
      return fig("braid", "", s, "Tap a strand, or a place where they cross.", null);
    },
    mount: function (f) { var cap = f.querySelector(".vz-cap"); f.addEventListener("click", function (ev) { var t = ev.target.closest('[data-vact="br"]'); if (!t) return; var v = t.getAttribute("data-v"); cap.innerHTML = v === "a" ? "<strong>SGI teaching</strong>, as SGI sources give it. " + TAG.s : v === "b" ? "<strong>Psychological research</strong>, marked Research says. " + TAG.r : "<strong>A crossing</strong> is this app's own reading, and is marked Interpretation. " + TAG.i; }); }
  };
  R.spread = {
    html: function () {
      var d = "M0 90"; for (var x = 0; x <= 360; x += 4) { var y = 90; [70, 180, 290].forEach(function (c) { var u = (x - c) / 36; y += 30 * Math.exp(-u * u); }); d += " L" + x + " " + y.toFixed(1); }
      var s = '<svg class="vz-svg" viewBox="0 40 360 120" role="group" aria-label="Three equal basins. A single pin dropped in the middle spreads into a pool lying across all three, deepest in the middle."><path class="sp-pool"/><path d="' + d + ' L360 160 L0 160Z" class="vz-land sp-land"/><path d="' + d + '" class="vz-ridge"/><g class="sp-pin"><path d="M180 50 V96" class="vz-ink2"/><circle cx="180" cy="50" r="6" class="sp-head"/></g>' + tx(70, 154, "neighbor", { c: "vz-l" }) + tx(180, 154, "center of gravity", { c: "vz-l vz-strong" }) + tx(290, 154, "neighbor", { c: "vz-l" }) + "</svg>";
      return fig("spread", "", s, "<strong>Try to place a person at one point.</strong>", "The pool pictures “a distribution over at least three levels”, which is how Cook-Greuter describes a center of gravity. " + TAG.s, { ctl: btn("pin", "Drop a pin") });
    },
    mount: function (f) {
      var pool = f.querySelector(".sp-pool"), pin = f.querySelector(".sp-pin"), cap = f.querySelector(".vz-cap"), on = M("spread", false);
      function shape(k) { var d = "", top = []; for (var x = 0; x <= 360; x += 4) { var y = 90; [70, 180, 290].forEach(function (c) { var u = (x - c) / 36; y += 30 * Math.exp(-u * u); }); var u2 = (x - 180) / (20 + 90 * k), lv = y - (8 + 14 * k) * Math.exp(-u2 * u2) * (k > 0 ? 1 : 0); top.push([x, Math.min(y, lv)]); } d = "M" + top.map(function (p) { return p[0] + " " + p[1].toFixed(1); }).join(" L") + " L360 160 L0 160Z"; return d; }
      function set(k) { pool.setAttribute("d", shape(k)); pin.style.opacity = 1 - k; }
      set(on ? 1 : 0);
      f.addEventListener("click", function (ev) { if (!ev.target.closest('[data-vact="pin"]')) return; on = mem.spread = true; cap.innerHTML = "<strong>It spreads.</strong> Nobody lives at one stage all the time; a center of gravity is a pool across neighbors, deepest at one. " + TAG.s; if (H.RM()) { set(1); return; } var t0 = null; requestAnimationFrame(function s2(t) { if (!t0) t0 = t; var u = Math.min(1, (t - t0) / 1100); set(1 - Math.pow(1 - u, 3)); if (u < 1) requestAnimationFrame(s2); }); });
    }
  };
  R.reorder = {
    html: function () {
      var s = '<svg class="vz-svg" viewBox="0 150 360 120" role="group" aria-label="Seven trees, one size. Shuffling changes only their order; no tree grows, rises or moves up."><path d="M0 250 H360" class="vz-gline"/>';
      C().stages.forEach(function (g, i) { s += '<g class="ro-t" data-i="' + i + '">' + pfig(g.id, 12 + i * 48, 160, 48, 90) + "</g>"; });
      return fig("reorder", "", s + "</svg>", "Shuffle them. Every tree keeps its size and its ground.", "Order on this page is only order. " + TAG.i, { ctl: btn("shuf", "Shuffle the order") });
    },
    mount: function (f) {
      var ts = [].slice.call(f.querySelectorAll(".ro-t")), ord = M("ro", [0, 1, 2, 3, 4, 5, 6]), cap = f.querySelector(".vz-cap");
      function place() { ts.forEach(function (t, i) { t.style.transform = "translateX(" + ((ord.indexOf(i) - i) * 48) + "px)"; }); }
      place();
      f.addEventListener("click", function (ev) { if (!ev.target.closest('[data-vact="shuf"]')) return; for (var i = ord.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = ord[i]; ord[i] = ord[j]; ord[j] = t; } place(); cap.innerHTML = "<strong>New order:</strong> " + ord.map(function (i) { return e(C().stages[i].name); }).join(", ") + ". Same trees, same size, same ground."; });
    }
  };

  /* ---------- the early self: roots ---------- */
  R.roots = {
    html: function () {
      var s = '<svg class="vz-svg" viewBox="0 150 360 170" role="group" aria-label="Seven trees above ground, with one shared web of roots below. Under stress, water draws down into the roots; with rest it rises again."><path d="M0 250 H360 V320 H0Z" class="rt-soil"/><rect class="rt-water" x="0" y="252" width="360" height="68"/>';
      var r = H.rng(3), roots = ""; for (var i = 0; i < 7; i++) { var x = 36 + i * 48; for (var k = 0; k < 4; k++) roots += '<path d="M' + x + " 250 Q" + (x + (r() - 0.5) * 40).toFixed(0) + " " + (270 + r() * 20).toFixed(0) + " " + (x + (r() - 0.5) * 70).toFixed(0) + " " + (292 + r() * 22).toFixed(0) + '" class="rt-root"/>'; }
      s += roots; C().stages.forEach(function (g, i) { s += H.inkTree(36 + i * 48, 250, i, H.stageTint(i), ' class="vz-tree-s"'); });
      s += tx(180, 314, "the early ways: roots every later way keeps", { c: "vz-l vz-onc" }) + "</svg>";
      return fig("roots", "", s, "Every later way of seeing is built on the early ones, and keeps them.", null, { ctl: btn("stress", "Under extreme stress", false) });
    },
    mount: function (f) {
      var body = C().early.body, para = H.ofType(body, "p").filter(function (p) { return /fall back/i.test(txt(p.x)); })[0], cap = f.querySelector(".vz-cap"), b = f.querySelector('[data-vact="stress"]'), on = false;
      f.addEventListener("click", function (ev) { if (!ev.target.closest('[data-vact="stress"]')) return; on = !on; b.setAttribute("aria-pressed", on); f.classList.toggle("on", on); cap.innerHTML = on ? plain(para.x) + " " + TAG.s : "With rest, support and safety, the water rises again. " + TAG.s; });
    }
  };

  /* ---------- dignity: ten equal stones ---------- */
  function stones(sel, pick) {
    var D = C().dignity, s = '<svg class="vz-svg" viewBox="0 0 360 300" role="group" aria-label="Ten equal stones in a ring, one for each dignity element.">';
    D.forEach(function (d, i) { var a = (-90 + i * 36) * Math.PI / 180, x = 180 + 112 * Math.cos(a), y = 150 + 112 * Math.sin(a), ls = H.wrap(d.name.replace(/^Acceptance of /, ""), 11);
      s += '<g class="ds-s' + (sel === i ? " on" : "") + '" ' + (pick ? 'data-act="pickDraft" data-k="el" data-v="' + i + '"' : 'data-vact="st" data-i="' + i + '"') + ' role="button" tabindex="0" aria-label="' + e(d.name) + '"' + (pick ? ' aria-pressed="' + (sel === i) + '"' : "") + '><path d="M' + (x - 28) + " " + y + " C" + (x - 28) + " " + (y - 22) + " " + (x + 28) + " " + (y - 24) + " " + (x + 28) + " " + y + " C" + (x + 28) + " " + (y + 20) + " " + (x - 28) + " " + (y + 22) + " " + (x - 28) + " " + y + 'Z"/>' + tx(x, y + (ls.length > 1 ? -2 : 4), "", { lines: ls.slice(0, 2), lh: 11, c: "ds-t" }) + "</g>"; });
    return s + '<circle cx="180" cy="150" r="40" class="ds-pond"/>' + tx(180, 154, "dignity", { c: "vz-l" }) + "</svg>";
  }
  R.stones = {
    html: function () { return fig("stones", "", stones(-1, false), "Ten elements, one size each. Tap a stone.", "The ten elements are Donna Hicks's. " + TAG.s); },
    mount: function (f) { var D = C().dignity, cap = f.querySelector(".vz-cap"); f.addEventListener("click", function (ev) { var t = ev.target.closest('[data-vact="st"]'); if (!t) return; var d = D[+t.getAttribute("data-i")]; f.querySelectorAll(".ds-s").forEach(function (x) { x.classList.toggle("on", x === t); }); cap.innerHTML = "<strong>" + e(d.name) + ".</strong> " + plain(d.gloss) + " <em>" + plain(d.question) + "</em> " + TAG.s; }); }
  };
  V.stonePicker = function (sel) { return '<div class="vz vz-pick">' + stones(sel, true) + "</div>"; };

  /* ---------- practice: three nested circles ---------- */
  R.nest = {
    html: function () {
      var P = C().practices, RAD = { begin: 0, self: 76, others: 138 }, s = '<svg class="vz-svg" viewBox="0 0 360 360" role="group" aria-label="Three nested circles: begin here at the center, with yourself around it, with others outside. Each dot is a practice; tap one to open it."><circle cx="180" cy="180" r="168" class="ns-r"/><circle cx="180" cy="180" r="106" class="ns-r"/><circle cx="180" cy="180" r="44" class="ns-r ns-c"/>';
      var by = {}; P.forEach(function (p) { if (RAD[p.area] == null) return; (by[p.area] = by[p.area] || []).push(p); });
      Object.keys(by).forEach(function (k) { var L = by[k], r = RAD[k]; L.forEach(function (p, i) { var a = (-90 + (i + 0.5) * 360 / L.length) * Math.PI / 180, x = 180 + r * Math.cos(a), y = 180 + r * Math.sin(a), lx = x, ly = y + 26, an = "middle";
        s += '<g class="ns-p" data-act="nav" data-r="p/' + p.id + '" role="link" tabindex="0" aria-label="' + e(txt(p.title)) + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="12"/>' + tx(lx, ly, "", { a: an, lines: H.wrap(txt(p.title), 14).slice(0, 2), lh: 11, c: "vz-l ns-t" }) + "</g>"; }); });
      s += tx(180, 24, "with others", { c: "vz-l vz-strong" }) + tx(180, 86, "with yourself", { c: "vz-l vz-strong" }) + "</svg>";
      return fig("nest", "", s, "Practice moves from your own center outward. Tap a dot to open a practice.", "The three groups are this app's own. " + TAG.i);
    }
  };

  /* ---------- practice heroes ---------- */
  R.breath = {
    html: function () { return fig("breath", "", '<svg class="vz-svg" viewBox="0 0 360 200" role="group" aria-label="A circle that widens when you tap as you breathe out, and slowly returns. Nothing is timed or scored."><circle cx="180" cy="100" r="80" class="bt-guide"/><circle cx="180" cy="100" r="40" class="bt-c" data-vact="out" role="button" tabindex="0" aria-label="I breathed out"/></svg>', "<strong>Tap as you breathe out.</strong> The circle follows your pace.", "Nothing is timed or scored."); },
    mount: function (f) { var c = f.querySelector(".bt-c"), r = 40; f.addEventListener("click", function (ev) { if (ev.target.closest('[data-vact="out"]')) { r = 78; c.setAttribute("r", r); } }); if (!H.RM()) H.addTick(function () { r = Math.max(40, r - 0.12); c.setAttribute("r", r.toFixed(1)); }); }
  };
  V.feelWheel = function (sel) {
    var CL = C().feel.clusters, n = CL.length, s = '<div class="vz vz-pick"><svg class="vz-svg" viewBox="0 0 360 300" role="group" aria-label="Seven families of feeling, equal slices of one wheel.">';
    CL.forEach(function (c, i) { var a0 = (-90 + i * 360 / n) * Math.PI / 180, a1 = (-90 + (i + 1) * 360 / n) * Math.PI / 180, am = (a0 + a1) / 2, r = 130, r0 = 44; var d = "M" + (180 + r0 * Math.cos(a0)).toFixed(1) + " " + (150 + r0 * Math.sin(a0)).toFixed(1) + " L" + (180 + r * Math.cos(a0)).toFixed(1) + " " + (150 + r * Math.sin(a0)).toFixed(1) + " A" + r + " " + r + " 0 0 1 " + (180 + r * Math.cos(a1)).toFixed(1) + " " + (150 + r * Math.sin(a1)).toFixed(1) + " L" + (180 + r0 * Math.cos(a1)).toFixed(1) + " " + (150 + r0 * Math.sin(a1)).toFixed(1) + " A" + r0 + " " + r0 + " 0 0 0 " + (180 + r0 * Math.cos(a0)).toFixed(1) + " " + (150 + r0 * Math.sin(a0)).toFixed(1) + "Z";
      s += '<g class="fw-s' + (String(sel) === String(i) ? " on" : "") + '" data-act="pickDraft" data-k="cluster" data-v="' + i + '" role="button" tabindex="0" aria-pressed="' + (String(sel) === String(i)) + '" aria-label="' + e(c.n) + '"><path d="' + d + '" style="fill:' + H.stageTint(i) + '"/>' + tx(180 + 88 * Math.cos(am), 154 + 88 * Math.sin(am), c.n, { c: "fw-t" }) + "</g>"; });
    return s + tx(180, 154, "where is it?", { c: "vz-l" }) + "</svg></div>";
  };
  V.petalPicker = function (sel) {
    var s = '<div class="vz vz-pick"><svg class="vz-svg" viewBox="0 0 360 320" role="group" aria-label="The ten worlds as ten equal petals.">';
    W().forEach(function (w, i) { var on = sel === w.id; s += '<g class="pp-p' + (on ? " on" : "") + '" data-act="pickDraft" data-k="world" data-v="' + w.id + '" role="button" tabindex="0" aria-pressed="' + on + '" aria-label="' + e(txt(w.name)) + '"><ellipse cx="0" cy="-96" rx="25" ry="50" transform="translate(180 160) rotate(' + (i * 36) + ')"/></g>'; var a = (-90 + i * 36) * Math.PI / 180; s += '<text x="' + (180 + 96 * Math.cos(a)).toFixed(1) + '" y="' + (164 + 96 * Math.sin(a)).toFixed(1) + '" text-anchor="middle" class="pp-t" lang="ja">' + e(w.kanji) + "</text>"; });
    return s + '<circle cx="180" cy="160" r="30" class="vz-hub"/>' + tx(180, 164, sel ? txt(H.world(sel).name) : "which?", { c: "vz-l vz-strong" }) + "</svg></div>";
  };
  R.wheel = { html: function () { return fig("wheel", "", V.feelWheel(-1).replace('<div class="vz vz-pick">', "").replace(/<\/div>$/, "").replace(/data-act="pickDraft"/g, 'data-vact="fw"'), "Seven families of feeling. Tap one to see its question.", "The families and their questions are this practice's feeling map. " + TAG.s); },
    mount: function (f) { var CL = C().feel.clusters, cap = f.querySelector(".vz-cap"); f.addEventListener("click", function (ev) { var t = ev.target.closest('[data-vact="fw"]'); if (!t) return; var c = CL[+t.getAttribute("data-v")]; f.querySelectorAll(".fw-s").forEach(function (x) { x.classList.toggle("on", x === t); }); cap.innerHTML = "<strong>" + e(c.n) + ":</strong> " + e(c.q) + " " + TAG.s; }); } };
  R.petals = { html: function () { return fig("petals", "", V.petalPicker(null).replace('<div class="vz vz-pick">', "").replace(/<\/div>$/, "").replace(/data-act="pickDraft"/g, 'data-vact="pp"'), "Ten equal petals. Tap one to see its line.", "One size for every world. " + TAG.s); },
    mount: function (f) { var cap = f.querySelector(".vz-cap"); f.addEventListener("click", function (ev) { var t = ev.target.closest('[data-vact="pp"]'); if (!t) return; var w = H.world(t.getAttribute("data-v")); f.querySelectorAll(".pp-p").forEach(function (x) { x.classList.toggle("on", x === t); }); cap.innerHTML = "<strong>" + plain(w.name) + ":</strong> " + plain(w.glance.line) + " " + TAG.s; }); } };
  R.dayline = {
    html: function () { return fig("dayline", "", '<svg class="vz-svg" viewBox="0 0 360 120" role="img" aria-label="One day, from dawn to night, with a mark at the present moment. No calendar and no streaks."><defs><linearGradient id="dlg" x1="0" x2="1"><stop offset="0" style="stop-color:var(--e-sky2)"/><stop offset=".5" style="stop-color:var(--e-sky1)"/><stop offset="1" style="stop-color:var(--e-m2)"/></linearGradient></defs><rect x="20" y="50" width="320" height="14" rx="7" fill="url(#dlg)"/><circle class="dl-now" cy="57" r="9"/>' + tx(20, 90, "dawn", { a: "start", c: "vz-l" }) + tx(340, 90, "night", { a: "end", c: "vz-l" }) + "</svg>", "One day at a time: one element, one sentence.", "No calendar and no streaks, by design."); },
    mount: function (f) { var d = new Date(), u = Math.max(0, Math.min(1, (d.getHours() + d.getMinutes() / 60 - 5) / 19)); f.querySelector(".dl-now").setAttribute("cx", (20 + u * 320).toFixed(1)); }
  };
  R.chantenso = {
    html: function () { return fig("chantenso", "", '<svg class="vz-svg" viewBox="0 0 360 200" role="group" aria-label="An ensō drawn slowly, a brush circle that is never quite closed."><path class="ce-p" d="M232 52c26 22 30 64 6 92s-74 34-102 10-32-74-8-100 66-30 96-12" pathLength="100"/></svg>', "A question, held for the minutes you choose. The circle is a clock, not a score.", null); },
    mount: function (f) { var p = f.querySelector(".ce-p"); if (H.RM()) { p.style.strokeDashoffset = 4; return; } var t0 = null; H.addTick(function (t) { if (!t0) t0 = t; var u = ((t - t0) / 9000) % 1.3; p.style.strokeDashoffset = (100 - Math.min(1, u) * 96).toFixed(1); }); }
  };
  R.layers = {
    html: function (id) {
      var p = C().practices.filter(function (x) { return x.id === id; })[0], needs = ["appreciated", "included", "free to choose", "respected", "useful"];
      var s = '<svg class="vz-svg" viewBox="0 0 360 190" role="group" aria-label="Words on the surface, with five needs underneath. Drag the surface aside to look under it."><g class="ly-need">' + needs.map(function (n, i) { return '<g><circle cx="' + (52 + i * 64) + '" cy="120" r="24" class="ly-n"/>' + tx(52 + i * 64, 124, "", { lines: H.wrap(n, 9), lh: 11, c: "vz-l vz-sm" }) + "</g>"; }).join("") + "</g>" +
        '<g class="ly-top" tabindex="0" role="slider" aria-label="Slide the words aside" aria-valuemin="0" aria-valuemax="100"><rect x="14" y="74" width="332" height="92" rx="4" class="ly-sheet"/>' + tx(180, 112, "“It always ends up like this.”", { c: "vz-t ly-q" }) + tx(180, 134, "“Fine, do it your way.”", { c: "vz-t ly-q" }) + "</g>" + tx(180, 40, "the words", { c: "vz-l vz-strong" }) + "</svg>";
      return fig("layers", id, s, "<strong>Slide the words aside</strong> to look for the need under them.", "The five needs are this practice's short list; the sample words are examples. " + TAG.s);
    },
    mount: function (f) { var svg = f.querySelector("svg"), top = f.querySelector(".ly-top"), cap = f.querySelector(".vz-cap"), o = 0, s0 = null; function set(v) { o = Math.max(0, Math.min(1, v)); top.setAttribute("transform", "translate(" + (o * 300).toFixed(0) + " 0)"); top.setAttribute("aria-valuenow", Math.round(o * 100)); if (o > 0.6) cap.innerHTML = "<strong>Underneath:</strong> do they need to feel appreciated, included, free to choose, respected, or useful here? Answer the need before the content. " + TAG.s; } H.drag(top, svg, function (p, first) { if (first) s0 = [p[0], o]; set(s0[1] + (p[0] - s0[0]) / 300); }); top.addEventListener("keydown", function (ev) { var k = { ArrowRight: 0.25, ArrowLeft: -0.25 }[ev.key]; if (k) { ev.preventDefault(); set(o + k); } }); }
  };
  R.seam = {
    html: function (id) {
      var p = C().practices.filter(function (x) { return x.id === id; })[0], steps = p.short.steps.length;
      var s = '<svg class="vz-svg" viewBox="0 0 360 150" role="group" aria-label="Two pieces of cloth with a torn seam between them. Each step of the repair adds stitches."><path d="M20 30 H170 L178 50 L166 72 L180 96 L170 120 H20Z M340 30 H190 L198 50 L186 72 L200 96 L190 120 H340Z" class="sm-cloth"/><g class="sm-st"></g></svg>';
      return fig("seam", id, s, "Each step closes part of the seam.", "A small miss, owned and mended before it hardens. " + TAG.i, { ctl: btn("stitch", "Next step") + btn("undo", "Start over") });
    },
    mount: function (f, id) {
      var p = C().practices.filter(function (x) { return x.id === id; })[0], S = p.short.steps, n = M("seam:" + id, 0), g = f.querySelector(".sm-st"), cap = f.querySelector(".vz-cap");
      function draw() { var h = ""; var per = Math.ceil(10 / S.length); for (var k = 0; k < Math.min(10, n * per); k++) { var y = 38 + k * 8.5; h += '<path d="M168 ' + y.toFixed(1) + ' L192 ' + (y + 4).toFixed(1) + '" class="sm-x"/>'; } g.innerHTML = h; }
      draw();
      f.addEventListener("click", function (ev) { var t = ev.target.closest("[data-vact]"); if (!t) return; if (t.getAttribute("data-vact") === "stitch") { if (n < S.length) { n++; mem["seam:" + id] = n; cap.innerHTML = "<strong>Step " + n + " of " + S.length + ":</strong> " + plain(S[n - 1]); } } else { n = mem["seam:" + id] = 0; cap.innerHTML = "Each step closes part of the seam."; } draw(); });
    }
  };

  /* ---------- where drawings go ---------- */
  R.__hero = function (kind, id) {
    var h = V.html;
    if (kind === "study") return h("orchard", "home", { nav: true });
    if (kind === "stage") return h("rings", id);
    if (kind === "world") return h("emblem", id);
    if (kind === "worlds") return h("lattice", "");
    if (kind === "bridge") return h("threads", "");
    if (kind === "early") return h("roots", "");
    if (kind === "dignity") return h("stones", "");
    if (kind === "practice") return h("nest", "");
    if (kind === "intro") return [h("sheets"), h("braid"), h("spread"), h("orchard", "intro", { nav: true, cap: "Every moment has weather. Under it, the climate changes slowly." }), h("reorder")][+id] || "";
    if (kind === "onboarding" && +id === 0) return h("orchard", "ob", { foot: "" });
    if (kind === "p") return ({ arrive: h("breath"), feel: h("wheel"), life: h("petals"), daily: h("dayline"), dignity: h("stones"), chant: h("chantenso"), listen: h("layers", "listen"), ground: h("seesaw", "p:ground"), repair: h("seam", "repair") })[id] || "";
    return "";
  };
  R.__after = function (pg, heading, depth) {
    var h = V.html, k = pg.kind, id = pg.id, g;
    if (k === "stage") {
      g = H.stage(id);
      if (heading === "How it makes meaning") return H.gapText(g) ? h("gap", id) : "";
      if (heading === "Why it holds") return H.whySteps(g).length ? h("loop", id) + (H.whySteps(g).length > 1 ? h("defense", id) : "") + (H.veilPara(g) ? h("veil", id) : "") : "";
      if (heading === "How it lives in you") return h("disc", "stage:" + id);
      if (heading === "Moving in and out") return h("terrain", id);
      if (heading === "What helps") return (H.ofType(H.helps(g), "steps").length ? h("pillars", id) : "") + (H.seesawText(H.helps(g)) ? h("seesaw", "stage:" + id) : "");
    }
    if (k === "world") {
      if (heading === "How it lives in you") return h("disc", "world:" + id);
      if (/^Buddhahood within it|^The nine worlds within it/.test(heading)) return h("within", id);
      if (/^Across the stages|^Not at the top of the stages/.test(heading)) { R.orchard.opts["w-" + id] = { cap: "This world can appear at any stage: the same weather over every tree." }; return h("orchard", "w-" + id, { cap: "This world can appear at any stage: the same weather over every tree, none singled out.", foot: "Seven trees, one size: none is singled out. " + TAG.i }); }
      if (/fits/.test(heading)) return h("fit", id);
    }
    if (k === "worlds") {
      if (/^A lean, not a box/.test(heading)) return h("marble");
      if (/^How states become habits/.test(heading)) return h("groove");
      if (/^Weather, not climate/.test(heading)) return h("orchard", "wi", { cap: "Weather passes over a climate that changes slowly." });
    }
    return "";
  };
})();

/* PsyDev drawings, part 3: the paintings.
   World ensō paintings with a living ink layer you can touch; stage paintings; the Unitive tree drawn in code
   (blind embossing, no ink); dignity paintings. The painted images were made with Google Gemini for this app;
   the moving layers and what they mean are this app's. Never reads or changes saved state. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, fig = H.fig, btn = H.btn, TAG = H.TAG, plain = H.plain;
  var RM = H.RM();
  var IMG = "img/";
  var CREDIT = "Painting made with Google Gemini from prompts written for this app.";

  /* ---------- the ten worlds: what to try, and what it shows ---------- */
  var WP = {
    hell: { alt: "Ensō painting: a whiteout blizzard swirling inside the circle, a snow-heavy pine bough breaking out at the top left, a frozen post and vanishing footprints, and one tiny red lantern near the centre.",
      try: "Drag through the snow.", got: "<strong>It fills back in, but not all the way.</strong> Each pass leaves the path a little clearer than before. In the blizzard, persistence is how a way opens." },
    hunger: { alt: "Ensō painting: cracked, drought-split earth, a withered pine reaching toward a pale mirage on the horizon, a crow on a dead branch outside the circle, and a heavy red sun hanging out of reach.",
      try: "Reach for the sun: press and drag toward it.", got: "<strong>It backs away as you chase it,</strong> and the ground cracks wider. Stop, and both settle; the sun comes back on its own. The chasing is what keeps it out of reach." },
    animality: { alt: "Ensō painting: pampas grass bent flat by a driving wind, splashed-ink rain slanting hard, small birds scattering, and a small red torii gate on a faint distant hill.",
      try: "Press and keep still for three breaths.", got: "<strong>The wind eases when you stop reacting to it.</strong> Move, and it picks up again. The weather is still there; you are no longer pushed by it.", still: true },
    anger: { alt: "Ensō painting in rigid woodblock style: scrolled thunderhead clouds pushing against each other over clawed waves, and a sharp red lightning bolt striking down.",
      try: "Drag upward to make your storm climb.", got: "<strong>Let go, and the rain comes.</strong> Both storms settle. The other side always rose a little higher, and the strike always landed at home. The relief was in letting go, not in winning.",
      strike: "<strong>The strike lands at your own base.</strong> And theirs is still a little higher. Keep climbing, or let go." },
    humanity: { alt: "Ensō painting: a raked gravel garden in calm concentric rings around three weathered stones, soft hills and clouds beyond, bamboo at the right edge, and one fallen red maple leaf on the gravel.",
      try: "Swipe across the gravel to rake it.", got: "<strong>Smooth again, for now.</strong> Small things keep drifting in. Humanity is tended, not finished." },
    heaven: { alt: "Ensō painting: snow melting on distant peaks, a small bridge over a stream, and a plum branch sweeping across the circle with red blossoms, a few petals already drifting away.",
      try: "Press and hold the blossoms.", got: "<strong>They stay only while you hold.</strong> Let go, and they fall. The joy is real, and it depends on conditions." },
    learning: { alt: "Ensō painting in scholarly style: steep clear cliffs, a pagoda above a river valley, geese crossing, a small monk reading under one red maple, and a bronze temple bell hanging outside the circle.",
      try: "Tap to ring the bell.", got: "<strong>Each ring clears the mist a little more,</strong> and then it slowly returns. Learning keeps coming back to the bell.", btn: "Ring the bell" },
    realization: { alt: "Ensō painting: dawn mist over a still pond, a reed bending over the water, cattails and lotus leaves outside the circle, a dew-beaded web in the corner, and the sun seen only as a red reflection in the ripples.",
      try: "Press and hold still on the pond, and watch.", got: "<strong>Five links, each one causing the next.</strong> Nothing was added from outside. Tap a link below to trace it back.", btn: "Watch it happen",
      wait: "<strong>The drop waits, half-formed.</strong> Hold still a little longer.",
      links: ["Mist", "Dew", "A drop", "Ripples", "The sun's reflection"],
      trace: ["<strong>Mist.</strong> Where this chain starts, though it has causes of its own: the cool night, the pond itself.",
        "<strong>Dew gathers on the reed</strong> because the mist settled.",
        "<strong>A drop falls</strong> because dew gathered on the reed, because the mist settled.",
        "<strong>Ripples spread</strong> because a drop fell, because dew gathered, because the mist settled.",
        "<strong>The sun's reflection trembles</strong> because the ripples reached it, because a drop fell, because dew gathered, because the mist settled. Seeing the cause in the effect."] },
    bodhisattva: { alt: "Ensō painting: gentle slanting rain falling equally on a grey hillside, on a young pine, a clump of wild grass, and a red lotus opening in a small pond, with a thatched roof in the distance.",
      try: "Tap the pine, the grass or the lotus.", got: "", plants: [
        ["pine", "The pine", 0.33, 0.52, "<strong>The pine</strong> takes the rain slowly, down into old roots. It will show in years, not today."],
        ["grass", "The grass", 0.47, 0.6, "<strong>The grass</strong> drinks at once and springs up by evening. Small and quick is still received."],
        ["lotus", "The lotus", 0.67, 0.62, "<strong>The lotus</strong> opens its cup and holds the rain. Same rain, received in its own way."]] },
    buddhahood: { alt: "Ensō painting: almost all empty paper; inside an unhurried, balanced circle, a vast still sea meets the sky at a faint horizon, with a red sun at the centre of the horizon and three tiny cranes outside the circle.",
      try: "Weather still crosses at full strength. Press and hold the centre.", got: "<strong>The storms pass through untouched.</strong> The sun and the horizon stay where they are. Not the absence of weather: a center the weather can't move." }
  };
  var PARABLE = "Same rain on every plant: the parable of the medicinal herbs, Lotus Sutra, chapter 5. " + TAG.s;

  /* ---------- tiny canvas toolkit ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function circleClip(g, S, cx, cy, r) { g.beginPath(); g.arc(cx * S, cy * S, r * S, 0, Math.PI * 2); g.clip(); }
  function glow(g, S, x, y, r, col, a) { var gr = g.createRadialGradient(x * S, y * S, 0, x * S, y * S, r * S); gr.addColorStop(0, "rgba(" + col + "," + a + ")"); gr.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = gr; g.fillRect((x - r) * S, (y - r) * S, 2 * r * S, 2 * r * S); }
  function streaks(g, S, list, col, wdt) { g.strokeStyle = col; g.lineWidth = wdt; g.lineCap = "round"; g.beginPath(); list.forEach(function (p) { g.moveTo(p.x * S, p.y * S); g.lineTo((p.x - p.dx) * S, (p.y - p.dy) * S); }); g.stroke(); }
  /* soft veil from a coarse grid of opacities */
  function Veil(n, rgb) {
    var c = document.createElement("canvas"); c.width = c.height = n; var x = c.getContext("2d"), img = x.createImageData(n, n), v = new Float32Array(n * n), cap = new Float32Array(n * n);
    return { n: n, v: v, cap: cap, fill: function (a) { for (var i = 0; i < v.length; i++) { v[i] = a; cap[i] = a; } },
      draw: function (g, S) { for (var i = 0; i < v.length; i++) { var cx = ((i % n) + 0.5) / n - 0.5, cy = (Math.floor(i / n) + 0.5) / n - 0.5, fall = clamp((0.4 - Math.sqrt(cx * cx + cy * cy)) / 0.09, 0, 1); img.data[i * 4] = rgb[0]; img.data[i * 4 + 1] = rgb[1]; img.data[i * 4 + 2] = rgb[2]; img.data[i * 4 + 3] = clamp(v[i], 0, 1) * fall * 255; } x.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, S, S); },
      wipe: function (px, py, r, keep) { for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) { var dx = (i + 0.5) / n - px, dy = (j + 0.5) / n - py, d = Math.sqrt(dx * dx + dy * dy); if (d < r) { var k = j * n + i, f = d / r; v[k] *= f; if (keep) cap[k] = Math.max(keep, cap[k] * (0.9 + 0.1 * f)); } } },
      regrow: function (dt, rate) { for (var i = 0; i < v.length; i++) if (v[i] < cap[i]) v[i] = Math.min(cap[i], v[i] + rate * dt); } };
  }

  /* ---------- the living layers ---------- */
  var SIM = {
    hell: function () {
      var P = [], veil = Veil(40, [248, 249, 251]), lastWipe = null;
      veil.fill(0.5);
      for (var i = 0; i < 170; i++) P.push({ r: rnd(0.03, 0.42), a: rnd(0, 6.28), s: rnd(0.6, 2.2), w: rnd(0.6, 1.2) });
      return {
        step: function (dt) { veil.regrow(dt, 0.05); P.forEach(function (p) { p.a += dt * p.w * (0.35 + 0.05 / (p.r + 0.04)); p.r += dt * 0.012; if (p.r > 0.43) { p.r = rnd(0.02, 0.1); } }); },
        draw: function (g, S, t) {
          g.save(); veil.draw(g, S); circleClip(g, S, 0.5, 0.5, 0.42); glow(g, S, 0.61, 0.38, 0.05, "214,74,44", 0.18 + 0.08 * Math.sin(t / 900)); g.fillStyle = "rgba(255,255,255,.88)";
          P.forEach(function (p) { var x = 0.52 + Math.cos(p.a) * p.r, y = 0.47 + Math.sin(p.a) * p.r * 0.9; g.beginPath(); g.arc(x * S, y * S, p.s * S / 400, 0, 6.29); g.fill(); }); g.restore();
        },
        down: function (p) { lastWipe = p; veil.wipe(p[0], p[1], 0.07, 0.12); },
        move: function (p) { if (!lastWipe) return; var dx = p[0] - lastWipe[0], dy = p[1] - lastWipe[1], d = Math.sqrt(dx * dx + dy * dy), n = Math.ceil(d / 0.02); for (var k = 1; k <= n; k++) veil.wipe(lastWipe[0] + dx * k / n, lastWipe[1] + dy * k / n, 0.07, 0.12); lastWipe = p; },
        up: function () { lastWipe = null; return true; }
      };
    },
    hunger: function () {
      var HOME = [0.6, 0.33], sun = HOME.slice(), chase = 0, ptr = null, last = null, D = [], CR = [];
      for (var i = 0; i < 34; i++) D.push({ x: rnd(0.2, 0.8), y: rnd(0.45, 0.85), s: rnd(0.5, 1.6), v: rnd(0.01, 0.03) });
      var r0 = H.rng(17);
      for (i = 0; i < 9; i++) { var x = 0.32 + r0() * 0.4, y = 0.6 + r0() * 0.2, pts = [[x, y]]; for (var k = 0; k < 6; k++) { x += (r0() - 0.5) * 0.06; y += 0.012 + r0() * 0.02; pts.push([x, y]); } CR.push(pts); }
      return {
        step: function (dt) {
          if (ptr) {
            var dx = sun[0] - ptr[0], dy = sun[1] - ptr[1], d = Math.sqrt(dx * dx + dy * dy) || 0.001;
            if (d < 0.24) { var tx = ptr[0] + dx / d * 0.24, ty = ptr[1] + dy / d * 0.24; sun[0] += (tx - sun[0]) * Math.min(1, dt * 5); sun[1] += (ty - sun[1]) * Math.min(1, dt * 5); }
          } else { sun[0] += (HOME[0] - sun[0]) * Math.min(1, dt * 0.45); sun[1] += (HOME[1] - sun[1]) * Math.min(1, dt * 0.45); chase = Math.max(0, chase - dt * 0.22); }
          var cx = sun[0] - 0.52, cy = sun[1] - 0.48, cd = Math.sqrt(cx * cx + cy * cy); if (cd > 0.31) { sun[0] = 0.52 + cx / cd * 0.31; sun[1] = 0.48 + cy / cd * 0.31; }
          if (sun[1] > 0.44) sun[1] = 0.44;
          D.forEach(function (q) { q.y -= q.v * dt * (1 + chase * 2); q.x += Math.sin(q.y * 30) * 0.0006; if (q.y < 0.3) { q.y = rnd(0.7, 0.85); q.x = rnd(0.2, 0.8); } });
        },
        draw: function (g, S, t) {
          g.save(); circleClip(g, S, 0.52, 0.5, 0.4);
          var off = Math.hypot(sun[0] - HOME[0], sun[1] - HOME[1]);
          if (off > 0.004) { var ca = clamp(off / 0.03, 0, 1); glow(g, S, HOME[0], HOME[1], 0.11, "248,244,240", ca); g.fillStyle = "rgba(248,244,240," + ca + ")"; g.beginPath(); g.arc(HOME[0] * S, HOME[1] * S, 0.068 * S, 0, 6.29); g.fill(); }
          if (off > 0.004) { glow(g, S, sun[0], sun[1], 0.08, "240,150,120", 0.5); g.fillStyle = "rgba(214,66,28,.95)"; g.beginPath(); g.arc(sun[0] * S, sun[1] * S, 0.045 * S, 0, 6.29); g.fill(); }
          for (var k = 0; k < 5; k++) { var y = 0.42 + k * 0.016; g.strokeStyle = "rgba(255,246,232," + (0.12 + chase * 0.25) + ")"; g.lineWidth = S / 260; g.beginPath(); for (var x = 0.14; x <= 0.9; x += 0.02) { var yy = y + Math.sin(x * 26 + t / 420 + k) * (0.003 + chase * 0.004); if (x === 0.14) g.moveTo(x * S, yy * S); else g.lineTo(x * S, yy * S); } g.stroke(); }
          if (chase > 0.01) { g.strokeStyle = "rgba(40,30,24," + (0.35 + chase * 0.6) + ")"; g.lineCap = "round"; g.lineJoin = "round";
            CR.forEach(function (pts) { var n = 1 + Math.round((pts.length - 1) * clamp(chase * 1.3, 0, 1)); g.lineWidth = S / 650 * (1 + chase * 5); g.beginPath(); g.moveTo(pts[0][0] * S, pts[0][1] * S); for (var j = 1; j < n; j++) g.lineTo(pts[j][0] * S, pts[j][1] * S); g.stroke(); }); }
          g.fillStyle = "rgba(120,96,70,.3)"; D.forEach(function (q) { g.beginPath(); g.arc(q.x * S, q.y * S, q.s * S / 420, 0, 6.29); g.fill(); });
          g.restore();
        },
        down: function (p) { ptr = p; last = p; }, move: function (p) { if (!ptr) return; var d = Math.hypot(p[0] - last[0], p[1] - last[1]); chase = Math.min(1, chase + d * 2.2); ptr = p; last = p; },
        up: function () { ptr = null; return chase > 0.15; }
      };
    },
    animality: function () {
      var L = [], wind = 0.8, target = 0.9, next = 2, still = 0, holding = false, origin = null, calm = false, onCalm = null;
      for (var i = 0; i < 140; i++) L.push({ x: rnd(-0.2, 1.1), y: rnd(0, 1), dx: 0, dy: 0, v: rnd(0.7, 1.2) });
      var api = {
        step: function (dt) {
          next -= dt; if (next < 0) { target = rnd(0.55, 1); next = rnd(1.6, 3.6); }
          if (holding) { still += dt; if (still > 3 && !calm) { calm = true; if (onCalm) onCalm(); } } else { still = 0; calm = false; }
          wind += ((calm ? 0.05 : target) - wind) * Math.min(1, dt * (calm ? 0.8 : 1.6));
          L.forEach(function (p) { var sp = (0.35 + wind * 0.9) * p.v; p.dx = sp * 0.07 * (0.3 + wind); p.dy = sp * 0.05; p.x += p.dx * dt * 6; p.y += p.dy * dt * 6; if (p.x > 1.1 || p.y > 1.05) { p.x = rnd(-0.3, 0.9); p.y = rnd(-0.1, 0.1); } });
        },
        draw: function (g, S) { g.save(); circleClip(g, S, 0.52, 0.5, 0.42); var n = Math.round(L.length * (0.25 + wind * 0.75)); streaks(g, S, L.slice(0, n), "rgba(40,44,48," + (0.24 + wind * 0.28) + ")", S / 460); g.restore(); },
        down: function (p) { holding = true; origin = p; still = 0; },
        move: function (p) { if (origin && Math.abs(p[0] - origin[0]) + Math.abs(p[1] - origin[1]) > 0.025) { still = 0; calm = false; origin = p; } },
        up: function () { holding = false; origin = null; return false; },
        hold: function (on) { holding = on; still = 0; if (!on) calm = false; },
        set onCalm(f) { onCalm = f; }
      };
      return api;
    },
    anger: function () {
      var press = 0, hy = 0, hr = 0.05, vr = 0, start = null, rain = 0, strike = 0, struck = false, Rn = [], shake = 0, hook = null, BASE = 0.47;
      for (var i = 0; i < 90; i++) Rn.push({ x: rnd(0, 1), y: rnd(0, 1), dx: 0.004, dy: 0.05, v: rnd(0.8, 1.2) });
      function tower(g, S, x, h, a) { var n = 2 + Math.round(h / 0.028), k, P = []; for (k = 0; k < n; k++) { var u = k / Math.max(1, n - 1), yy = BASE - 0.03 - u * (0.04 + h); [-1, 1].forEach(function (j) { P.push([x + j * (0.03 - u * 0.01) + ((k % 2) ? 0.012 : -0.012), yy - (k % 2 ? 0.006 : 0), 0.042 - u * 0.012]); }); }
        if (a < 0.02) return; g.save(); g.globalAlpha = a; g.beginPath(); P.forEach(function (q) { g.moveTo((q[0] + q[2]) * S, q[1] * S); g.arc(q[0] * S, q[1] * S, q[2] * S, 0, 6.29); });
        g.strokeStyle = "rgb(34,34,38)"; g.lineWidth = S / 190; g.lineJoin = "round"; g.stroke(); g.fillStyle = "rgb(226,222,214)"; g.fill();
        g.strokeStyle = "rgba(34,34,38,.75)"; g.lineWidth = S / 520; P.forEach(function (q, j) { if (j % 3) return; var r = q[2] * 0.45, d = j % 2 ? 1 : -1; g.beginPath(); g.arc((q[0] + d * q[2] * 0.15) * S, (q[1] + q[2] * 0.1) * S, r * S, Math.PI * 0.9, Math.PI * 2.4); g.stroke(); }); g.restore(); }
      return {
        hook: function (h) { hook = h; },
        step: function (dt) {
          if (!start) press = Math.max(0, press - dt * 0.5);
          hy += (press * 0.2 - hy) * Math.min(1, dt * 6);
          var target = hy + (press > 0.02 || hy > 0.02 ? 0.05 : 0.02); vr += (target - hr) * 26 * dt - vr * 3.2 * dt; hr += vr * dt; if (hr < 0) { hr = 0; vr = 0; }
          if (start && press > 0.72 && !struck) { struck = true; strike = 1; if (hook) hook.say(hook.w.strike); }
          strike = Math.max(0, strike - dt * 0.8); rain = Math.max(0, rain - dt * 0.15);
          Rn.forEach(function (p) { p.y += 0.6 * p.v * dt; p.x += 0.05 * dt; if (p.y > 1) { p.y = 0; p.x = rnd(0, 1); } });
          shake = start ? press : 0;
        },
        draw: function (g, S, t) {
          g.save(); circleClip(g, S, 0.5, 0.5, 0.41);
          if (!RM && shake > 0.05) g.translate(Math.sin(t / 37) * shake * S / 300, Math.cos(t / 41) * shake * S / 340);
          var dim = Math.max(hy, hr) * 1.2; if (dim > 0.01) glow(g, S, 0.5, 0.5, 0.42, "48,24,22", dim * 0.3);
          if (hy > 0.005 || hr > 0.03) { var ta = clamp(Math.max(hy, hr) * 9, 0, 1); tower(g, S, 0.31, hy, ta); tower(g, S, 0.68, hr, ta); }
          if (strike > 0.01) { g.save(); g.strokeStyle = "rgba(232,86,48," + (0.85 * strike) + ")"; g.lineWidth = S / 90; g.lineJoin = "round"; g.shadowColor = "rgba(232,86,48,.8)"; g.shadowBlur = S / 40 * strike;
            g.beginPath(); g.moveTo(0.31 * S, (BASE - 0.01) * S); g.lineTo(0.28 * S, 0.54 * S); g.lineTo(0.32 * S, 0.555 * S); g.lineTo(0.29 * S, 0.63 * S); g.lineTo(0.33 * S, 0.64 * S); g.lineTo(0.31 * S, 0.7 * S); g.stroke(); g.restore(); }
          if (rain > 0.01) streaks(g, S, Rn, "rgba(60,72,80," + (rain * 0.45) + ")", S / 600);
          g.restore();
        },
        down: function (p) { start = p; struck = false; },
        move: function (p) { if (start) press = clamp((start[1] - p[1]) * 2.6, 0, 1); },
        up: function () { var had = press > 0.2; start = null; if (had) rain = 1; return had; }
      };
    },
    humanity: function () {
      var B = [], spawn = 0, trail = [], last = null;
      function add() { var a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * 0.36, x = 0.5 + Math.cos(a) * r, y = 0.68 + Math.sin(a) * r * 0.45; if (y < 0.55 || y > 0.86) return; B.push({ x: x, y: y, a: 0, k: Math.random() < 0.6, rot: rnd(0, 3.14) }); }
      for (var i = 0; i < 10; i++) add(); B.forEach(function (b) { b.a = 1; });
      return {
        step: function (dt) { spawn -= dt; if (spawn < 0 && B.length < 46) { add(); spawn = rnd(1, 2.2); } B.forEach(function (b) { b.a = Math.min(1, b.a + dt * 0.4); }); trail = trail.filter(function (s) { s.a -= dt * 0.6; return s.a > 0; }); },
        draw: function (g, S) {
          g.save(); circleClip(g, S, 0.5, 0.5, 0.41);
          g.strokeStyle = "rgba(120,120,116,.5)"; g.lineWidth = S / 700; trail.forEach(function (s) { g.globalAlpha = s.a; g.beginPath(); for (var k = -1; k <= 1; k++) { g.moveTo(s.x0 * S, (s.y0 + k * 0.012) * S); g.lineTo(s.x1 * S, (s.y1 + k * 0.012) * S); } g.stroke(); }); g.globalAlpha = 1;
          B.forEach(function (b) { g.save(); g.translate(b.x * S, b.y * S); g.rotate(b.rot); g.fillStyle = b.k ? "rgba(92,80,62," + 0.7 * b.a + ")" : "rgba(60,60,58," + 0.6 * b.a + ")"; g.beginPath(); if (b.k) g.ellipse(0, 0, S / 105, S / 270, 0, 0, 6.29); else g.arc(0, 0, S / 220, 0, 6.29); g.fill(); g.restore(); });
          g.restore();
        },
        down: function (p) { last = p; },
        move: function (p) { if (!last) return; trail.push({ x0: last[0], y0: last[1], x1: p[0], y1: p[1], a: 1 }); B = B.filter(function (b) { var dx = b.x - p[0], dy = b.y - p[1]; return dx * dx + dy * dy > 0.0036; }); last = p; },
        up: function () { last = null; return true; }
      };
    },
    heaven: function () {
      var P = [], hold = false, spawn = 0, BL = [[0.25, 0.68], [0.32, 0.6], [0.45, 0.5], [0.55, 0.42], [0.63, 0.32], [0.72, 0.24], [0.78, 0.18], [0.38, 0.47]];
      for (var i = 0; i < 9; i++) { var b0 = BL[i % BL.length]; P.push({ x: b0[0] + rnd(0, 0.2), y: b0[1] + rnd(0, 0.25), vx: 0.04, vy: 0.06, r: rnd(0, 6.28), s: rnd(0.8, 1.3), a: 1 }); }
      return {
        step: function (dt, t) {
          spawn -= dt; if (!hold && spawn < 0) { var b = BL[Math.floor(Math.random() * BL.length)]; P.push({ x: b[0] + rnd(-0.02, 0.02), y: b[1], vx: rnd(0.02, 0.06), vy: rnd(0.03, 0.06), r: rnd(0, 6.28), s: rnd(0.8, 1.3), a: 1 }); spawn = rnd(0.35, 0.8); }
          P.forEach(function (p) { if (hold) { p.vx *= 0.92; p.vy *= 0.92; p.y += Math.sin(t / 500 + p.r) * 0.0004; } else { p.vx += (0.05 - p.vx) * dt; p.vy += (0.07 - p.vy) * dt; } p.x += p.vx * dt + Math.sin(t / 700 + p.r) * 0.0006; p.y += p.vy * dt; p.r += dt * (hold ? 0.2 : 1.6); if (p.y > 0.95 || p.x > 1.02) p.a -= dt * 2; });
          P = P.filter(function (p) { return p.a > 0; });
        },
        draw: function (g, S) { P.forEach(function (p) { g.save(); g.translate(p.x * S, p.y * S); g.rotate(p.r); g.fillStyle = "rgba(214,68,56," + (0.85 * p.a) + ")"; g.beginPath(); g.ellipse(0, 0, p.s * S / 170, p.s * S / 300, 0, 0, 6.29); g.fill(); g.restore(); }); },
        down: function () { hold = true; }, move: function () {}, up: function () { hold = false; return true; }
      };
    },
    learning: function () {
      var clear = 0, rings = [], geese = [{ x: 0.3, y: 0.24 }, { x: 0.34, y: 0.26 }, { x: 0.38, y: 0.235 }], M = [];
      for (var i = 0; i < 16; i++) M.push({ x: rnd(0.1, 0.95), y: rnd(0.25, 0.8), r: rnd(0.08, 0.16), v: rnd(0.008, 0.02), L: i % 2 });
      return {
        step: function (dt) { clear = Math.max(0, clear - dt * 0.035); rings.forEach(function (r) { r.r += dt * 0.32; }); rings = rings.filter(function (r) { return r.r < 0.9; }); M.forEach(function (m) { m.x += m.v * dt; if (m.x > 1.05) m.x = -0.05; }); geese.forEach(function (q) { q.x += dt * 0.012; if (q.x > 0.85) q.x -= 0.6; }); },
        draw: function (g, S) {
          g.save(); circleClip(g, S, 0.55, 0.5, 0.39);
          M.forEach(function (m) { var a = (m.L ? 0.5 : 0.36) * clamp(m.L ? 1 - clear * 1.6 : 1 - (clear - 0.4) * 1.6, 0, 1); if (a > 0.01) glow(g, S, m.x, m.y, m.r, "250,250,250", a); });
          g.strokeStyle = "rgba(40,40,40,.6)"; g.lineWidth = S / 700; geese.forEach(function (q) { g.beginPath(); g.moveTo((q.x - 0.008) * S, (q.y - 0.004) * S); g.lineTo(q.x * S, q.y * S); g.lineTo((q.x + 0.008) * S, (q.y - 0.004) * S); g.stroke(); });
          g.restore();
          rings.forEach(function (r) { if (r.r <= 0) return; g.strokeStyle = "rgba(60,60,60," + (0.4 * (1 - r.r / 0.9)) + ")"; g.lineWidth = S / 500; g.beginPath(); g.arc(0.07 * S, 0.1 * S, r.r * S, 0, 6.29); g.stroke(); });
        },
        tap: function () { clear = Math.min(1.2, clear + 0.6); rings.push({ r: 0.04 }, { r: -0.03 }); },
        down: function () {}, move: function () {}, up: function () { this.tap(); return true; }
      };
    },
    realization: function () {
      var DEW = [0.495, 0.548], POND = [0.505, 0.675], MIST = [0.44, 0.36], LP = [[0.36, 0.33], [0.43, 0.56], [0.56, 0.61], [0.27, 0.73], [0.62, 0.74]];
      var c = 0, hold = false, auto = false, still = 0, origin = null, rip = [{ r: 0.03 }, { r: 0.1 }, { r: 0.17 }], rest = 0, hook = null, trace = -1, traceT = 0, told = false, mx = 0;
      function lab(g, S, i, a, on) { var p = LP[i]; g.font = "600 " + Math.round(S / 34) + "px 'Public Sans',system-ui,sans-serif"; var w = g.measureText(i === 4 ? "reflection" : (["mist", "dew", "drop", "ripples"][i])).width;
        g.fillStyle = "rgba(250,248,244," + 0.82 * a + ")"; g.fillRect(p[0] * S - w / 2 - S / 120, p[1] * S - S / 30, w + S / 60, S / 22); g.fillStyle = on ? "rgba(178,52,30," + a + ")" : "rgba(30,34,38," + a + ")"; g.textAlign = "center"; g.fillText(i === 4 ? "reflection" : (["mist", "dew", "drop", "ripples"][i]), p[0] * S, p[1] * S); }
      return {
        hook: function (h) { hook = h; },
        step: function (dt) {
          mx += dt;
          if ((hold && still > 0.4) || auto) { c = Math.min(5, c + dt * 0.55); }
          if (hold) still += dt;
          if (c >= 3 && c < 4.95 && rip.length < 5 && (c - 3) * 5 > rip.length - 0) rip.push({ r: 0.005 });
          rip.forEach(function (r) { r.r += dt * 0.05; }); rip = rip.filter(function (r) { return r.r < 0.22; });
          if (c >= 5) { rest += dt; if (!told) { told = true; auto = false; if (hook) { hook.say(hook.w.got); hook.links(); } } if (rest > 4) { c = 0; rest = 0; told = false; } }
          if (trace >= 0) { traceT += dt; if (traceT > 7) trace = -1; }
        },
        draw: function (g, S, t) {
          g.save(); circleClip(g, S, 0.5, 0.5, 0.41);
          glow(g, S, 0.36 + Math.sin(mx / 6) * 0.04, 0.35, 0.14, "250,250,248", 0.35); glow(g, S, 0.6 + Math.cos(mx / 7) * 0.04, 0.38, 0.12, "250,250,248", 0.3);
          if (c > 0 && c < 1.2) { var u = clamp(c, 0, 1); glow(g, S, MIST[0] + (DEW[0] - MIST[0]) * u, MIST[1] + (DEW[1] - MIST[1]) * u, 0.12 - 0.09 * u, "252,252,250", 0.75); }
          var dr = 0, dy = DEW[1];
          if (c >= 1 && c < 2) dr = (c - 1) * 0.011; else if (c >= 2 && c < 3) { dr = 0.011; var q = c - 2; dy = DEW[1] + (POND[1] - DEW[1]) * q * q; }
          if (dr > 0.001) { g.fillStyle = "rgba(160,176,186,.85)"; g.strokeStyle = "rgba(60,70,78,.8)"; g.lineWidth = S / 900; g.beginPath(); g.ellipse(DEW[0] * S, (dy + dr * 0.4) * S, dr * S, dr * 1.35 * S, 0, 0, 6.29); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc((DEW[0] - dr * 0.35) * S, (dy) * S, dr * 0.3 * S, 0, 6.29); g.fill(); }
          rip.forEach(function (r) { if (r.r <= 0) return; g.strokeStyle = "rgba(70,78,84," + (0.55 * (1 - r.r / 0.22)) + ")"; g.lineWidth = S / 600; g.beginPath(); g.ellipse(POND[0] * S, POND[1] * S, r.r * S, r.r * 0.26 * S, 0, 0, 6.29); g.stroke(); });
          if (c >= 4) { var k = c >= 5 ? Math.max(0, 1 - rest / 4) : c - 4; glow(g, S, POND[0] + Math.sin(t / 90) * 0.006 * k, POND[1], 0.1, "232,86,62", 0.45 * k); }
          if (c > 0 && c < 5 || (c >= 5 && rest < 3)) { var n = Math.min(4, Math.floor(c)); for (var i = 0; i <= n; i++) lab(g, S, i, c >= 5 ? Math.max(0, 1 - rest / 3) : 1, false); }
          if (trace >= 0) { var a = traceT < 6 ? 1 : Math.max(0, 7 - traceT); g.setLineDash([S / 120, S / 140]); g.strokeStyle = "rgba(178,52,30," + 0.8 * a + ")"; g.lineWidth = S / 400; g.beginPath(); g.moveTo(LP[trace][0] * S, (LP[trace][1] - 0.01) * S); for (var j = trace - 1; j >= 0; j--) g.lineTo(LP[j][0] * S, (LP[j][1] - 0.01) * S); g.stroke(); g.setLineDash([]); for (j = 0; j <= trace; j++) lab(g, S, j, a, j === trace); }
          g.restore();
        },
        watch: function () { if (c >= 5) { c = 0; rest = 0; told = false; } auto = true; },
        traceBack: function (k) { trace = k; traceT = 0; },
        down: function (p) { hold = true; still = 0; origin = p; },
        move: function (p) { if (origin && Math.abs(p[0] - origin[0]) + Math.abs(p[1] - origin[1]) > 0.025) { still = 0; origin = p; } },
        up: function () { hold = false; origin = null; if (c > 0.05 && c < 5 && !auto && hook) hook.say(hook.w.wait); return false; }
      };
    },
    bodhisattva: function () {
      var L = [], splash = [];
      for (var i = 0; i < 110; i++) L.push({ x: rnd(0, 1.1), y: rnd(0, 1), dx: 0.012, dy: 0.05, v: rnd(0.8, 1.1) });
      return {
        step: function (dt) { L.forEach(function (p) { p.y += 0.22 * p.v * dt; p.x -= 0.05 * p.v * dt; if (p.y > 1.02) { p.y = -0.03; p.x = rnd(0, 1.15); } }); splash.forEach(function (s) { s.r += dt * 0.06; }); splash = splash.filter(function (s) { return s.r < 0.09; }); },
        draw: function (g, S) {
          streaks(g, S, L, "rgba(70,78,84,.32)", S / 900);
          splash.forEach(function (s) { if (s.r <= 0) return; g.strokeStyle = "rgba(60,70,76," + (0.6 * (1 - s.r / 0.09)) + ")"; g.lineWidth = S / 600; g.beginPath(); g.ellipse(s.x * S, s.y * S, s.r * S, s.r * 0.4 * S, 0, 0, 6.29); g.stroke(); });
        },
        splashAt: function (x, y) { splash.push({ x: x, y: y + 0.03, r: 0.01 }, { x: x, y: y + 0.03, r: -0.02 }); },
        down: function () {}, move: function () {}, up: function () { return false; }
      };
    },
    buddhahood: function () {
      var hold = false, steady = 0, fronts = [], next = 1.5, kinds = ["snow", "rain", "mist", "wind"], ki = 0, P = [];
      for (var i = 0; i < 160; i++) P.push({ x: rnd(0, 1), y: rnd(0, 1), v: rnd(0.7, 1.3) });
      return {
        step: function (dt) {
          next -= dt; if (next < 0) { fronts.push({ k: kinds[ki++ % kinds.length], x: -0.4 }); next = 7.5; }
          fronts.forEach(function (f) { f.x += dt * 0.2; }); fronts = fronts.filter(function (f) { return f.x < 1.4; });
          steady += ((hold ? 1 : 0) - steady) * Math.min(1, dt * 1.5);
          P.forEach(function (p) { p.y += dt * 0.12 * p.v; p.x += dt * 0.03; if (p.y > 1) { p.y = 0; p.x = rnd(0, 1); } });
        },
        draw: function (g, S, t) {
          g.save(); circleClip(g, S, 0.5, 0.5, 0.41);
          fronts.forEach(function (f) {
            var x0 = f.x, w = 0.38;
            P.forEach(function (p) {
              if (p.x < x0 || p.x > x0 + w) return;
              var edge = Math.min(p.x - x0, x0 + w - p.x) / 0.08, a = clamp(edge, 0, 1);
              if (steady > 0.02) { var dy = Math.abs(p.y - 0.48), dx = Math.abs(p.x - 0.5); if (dy < 0.06 || (dx < 0.1 && dy < 0.12)) a *= 1 - steady; }
              if (a < 0.02) return;
              if (f.k === "snow") { g.fillStyle = "rgba(255,255,255," + 0.95 * a + ")"; g.beginPath(); g.arc(p.x * S, p.y * S, S / 210, 0, 6.29); g.fill(); g.strokeStyle = "rgba(110,120,126," + 0.65 * a + ")"; g.lineWidth = S / 900; g.stroke(); }
              else if (f.k === "rain") { g.strokeStyle = "rgba(50,58,64," + 0.62 * a + ")"; g.lineWidth = S / 560; g.beginPath(); g.moveTo(p.x * S, p.y * S); g.lineTo((p.x - 0.008) * S, (p.y - 0.05) * S); g.stroke(); }
              else if (f.k === "wind") { g.strokeStyle = "rgba(60,68,72," + 0.55 * a + ")"; g.lineWidth = S / 700; g.beginPath(); g.moveTo(p.x * S, p.y * S); g.lineTo((p.x - 0.06) * S, (p.y - 0.006) * S); g.stroke(); }
            });
            if (f.k === "mist") { for (var k = 0; k < 6; k++) { var mx = f.x + 0.06 * k, my = 0.3 + (k % 3) * 0.16; var a = 0.55; if (steady > 0.02 && Math.abs(my - 0.48) < 0.1) a *= 1 - steady; glow(g, S, mx, my, 0.14, "247,247,245", a); } }
          });
          if (steady > 0.02) glow(g, S, 0.5, 0.47, 0.09, "226,80,56", 0.32 * steady + 0.04 * Math.sin(t / 600) * steady);
          g.restore();
        },
        down: function (p) { if (Math.abs(p[0] - 0.5) < 0.16 && Math.abs(p[1] - 0.48) < 0.16) hold = true; }, move: function (p) { if (hold && (Math.abs(p[0] - 0.5) > 0.2 || Math.abs(p[1] - 0.48) > 0.2)) hold = false; },
        up: function () { var was = hold; hold = false; return was; }
      };
    }
  };

  /* ---------- the world painting hero ---------- */
  R.paint = {
    html: function (id) {
      var w = WP[id]; if (!w) return "";
      var ctl = "";
      if (w.btn && !RM) ctl += btn("tap", w.btn);
      if (w.links) ctl += '<div class="pt-links"' + (RM ? "" : " hidden") + '><span class="pt-lk">Trace back from</span>' + w.links.map(function (l, i) { return btn("link", e(l)).replace("<button", '<button data-k="' + i + '"'); }).join("") + "</div>";
      if (w.still && !RM) ctl += btn("still", "Be still", false);
      if (w.plants) ctl += w.plants.map(function (p) { return btn("plant", p[1]).replace("<button", '<button data-p="' + p[0] + '"'); }).join("");
      var box = '<div class="pt-box"><img class="pt-img" src="' + IMG + "w-" + id + '.webp" alt="' + e(w.alt) + '" width="820" height="820" decoding="async">' +
        (RM ? "" : '<canvas class="pt-cv" aria-hidden="true"></canvas><button type="button" class="pt-pause" data-vact="pause" aria-pressed="false" aria-label="Pause the motion"><span aria-hidden="true">❙❙</span></button>') + "</div>";
      var cap = RM ? "<strong>The painting is still,</strong> because your device asks for reduced motion. " + (w.got || PARABLE) : (w.plants ? "<strong>" + w.try + "</strong> " + PARABLE : "<strong>" + w.try + "</strong>");
      return fig("paint", id, box, cap, CREDIT + " The moving layer and its meaning are this app's. " + TAG.i, { ctl: ctl || null });
    },
    mount: function (f, id) {
      if (RM) {
        f.addEventListener("click", function (ev) { var lk = ev.target.closest('[data-vact="link"]'); if (lk) { f.querySelector(".vz-cap").innerHTML = WP[id].trace[+lk.getAttribute("data-k")] + " " + TAG.i; f.querySelectorAll('[data-vact="link"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === lk)); }); return; } var t = ev.target.closest('[data-vact="plant"]'); if (!t) return; var k = t.getAttribute("data-p"), q = WP[id].plants.filter(function (x) { return x[0] === k; })[0]; f.querySelector(".vz-cap").innerHTML = q[4] + " " + TAG.i; f.querySelectorAll('[data-vact="plant"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === t)); }); });
        return;
      }
      var w = WP[id], box = f.querySelector(".pt-box"), cv = f.querySelector(".pt-cv"), cap = f.querySelector(".vz-cap"), g = cv.getContext("2d"), sim = SIM[id](), S = 0, paused = false, vis = true, last = 0, alive = true, told = false;
      function size() { var r = box.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); S = Math.round(r.width * d); if (S && (cv.width !== S)) { cv.width = cv.height = S; } }
      size();
      var ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(box);
      var io = window.IntersectionObserver ? new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }) : null; if (io) io.observe(box);
      function say(html) { cap.innerHTML = html; }
      if (id === "animality") sim.onCalm = function () { say(w.got); told = true; };
      var LK = f.querySelector(".pt-links");
      if (sim.hook) sim.hook({ w: w, say: function (h) { say(h); }, links: function () { if (LK) LK.hidden = false; } });
      function frame(t) {
        if (!alive) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
        if (paused || !vis || document.hidden || !S) return;
        sim.step(dt, t); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); sim.draw(g, S, t);
      }
      H.addTick(frame);
      H.cleanup(function () { alive = false; if (ro) ro.disconnect(); if (io) io.disconnect(); });
      function norm(ev) { var r = box.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height]; }
      var down = false;
      cv.addEventListener("pointerdown", function (ev) { if (paused) return; down = true; try { cv.setPointerCapture(ev.pointerId); } catch (x) {} sim.down(norm(ev)); if (id === "hell" || id === "humanity" || id === "anger" || id === "hunger") ev.preventDefault(); });
      cv.addEventListener("pointermove", function (ev) { if (down) sim.move(norm(ev)); });
      function up(ev) {
        if (!down) return; down = false; var p = ev && ev.clientX != null ? norm(ev) : null;
        if (id === "bodhisattva" && p) { plant(nearPlant(p)); return; }
        var meaningful = sim.up(p); if (meaningful && w.got && id !== "animality") say(w.got);
      }
      cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", function () { down = false; sim.up(null); });
      cv.style.touchAction = (id === "hell" || id === "humanity" || id === "anger" || id === "hunger") ? "none" : "pan-y";
      function nearPlant(p) { var best = null, bd = 0.16; (w.plants || []).forEach(function (q) { var d = Math.hypot(q[2] - p[0], q[3] - p[1]); if (d < bd) { bd = d; best = q[0]; } }); return best; }
      function plant(k) { var q = (w.plants || []).filter(function (x) { return x[0] === k; })[0]; if (!q) return; sim.splashAt(q[2], q[3]); say(q[4] + " " + TAG.i); f.querySelectorAll('[data-vact="plant"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-p") === k)); }); }
      f.addEventListener("click", function (ev) {
        var t = ev.target.closest("[data-vact]"); if (!t) return; var a = t.getAttribute("data-vact");
        if (a === "pause") { paused = !paused; t.setAttribute("aria-pressed", String(paused)); t.setAttribute("aria-label", paused ? "Play the motion" : "Pause the motion"); t.innerHTML = '<span aria-hidden="true">' + (paused ? "▶" : "❙❙") + "</span>"; box.classList.toggle("is-paused", paused); }
        if (a === "tap") { if (id === "learning") { sim.tap(); say(w.got); } else if (id === "realization") { sim.watch(); say("<strong>Watch.</strong> Mist, dew, a drop, ripples, the sun's reflection."); } }
        if (a === "link") { var k = +t.getAttribute("data-k"); if (sim.traceBack) sim.traceBack(k); say(w.trace[k] + " " + TAG.i); f.querySelectorAll('[data-vact="link"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === t)); }); }
        if (a === "plant") plant(t.getAttribute("data-p"));
        if (a === "still") { var on = t.getAttribute("aria-pressed") !== "true"; t.setAttribute("aria-pressed", String(on)); sim.hold(on); if (!on) say("<strong>" + w.try + "</strong>"); }
      });
    }
  };

  /* ---------- the ensō, small, for the Study tiles and as a watermark ---------- */
  R.paint.tile = function (id) { return '<span class="st-enso" aria-hidden="true"><img src="' + IMG + "wt-" + id + '.webp" alt="" width="220" height="220" loading="lazy" decoding="async"></span>'; };
  R.paint.bleed = function (id) { return WP[id] ? '<img class="pg-bleed" src="' + IMG + "w-" + id + '.webp" alt="" aria-hidden="true" decoding="async">' : ""; };

  /* ---------- the seven stage paintings ---------- */
  var SP = {
    diplomat: { alt: "A gold folding screen: a dense thicket of intertwined saplings behind bands of gold cloud, a red cord woven through every branch.",
      cord: "<strong>The cord binds.</strong> A red cord weaves through every branch until you can't tell where one sapling ends; no single trunk shows. The self is held by the group, and held in place by it.",
      art: "<strong>Yamato-e folding screen.</strong> Gold-leaf cloud bands hide the roots and the ground, so you see the grove as one whole, never the single tree." },
    expert: { alt: "A woodblock-style pine standing rigidly straight on a rocky hill, pinned by taut orange cords staked into the ground.",
      cord: "<strong>The cord measures.</strong> An orange cord pulled taut like a carpenter's snapping line pins the pine straight from four sides. Right and wrong, staked to the ground.",
      art: "<strong>Ukiyo-e woodblock.</strong> Carved key lines and no wash: everything exact, nothing bleeds. It can't bend; it can only break." },
    achiever: { alt: "A grand cloud-pruned garden tree on a stone terrace, braced by many yellow ropes radiating from a tall central pole.",
      cord: "<strong>The cord braces.</strong> Yellow ropes run from a central pole to every branch, the snow-rigging gardeners use to keep a shape through winter. A self that plans its form and works to hold it.",
      art: "<strong>Niwaki, the garden tree.</strong> Cloud-pruned pads, drawn with Meiji-era realism: nature improved, managed, optimised." },
    pluralist: { alt: "A soft weeping willow by a misty pool, painted in greens and ochres without outlines, its branches and loose threads hanging toward the water.",
      cord: "<strong>The cord comes undone.</strong> The green cord has unravelled into loose threads that drift with the branches. Every strand is equal; none holds the centre.",
      art: "<strong>Boneless painting.</strong> Mokkotsu and tarashikomi, colour dropped into wet colour: no outlines, every edge bleeds into the next. Beautiful, and with nowhere solid to stand." },
    strategist: { alt: "A scarred, windswept pine bonsai-like tree clinging to a mossy cliff, a deep blue cord wrapped around its trunk and tied to a heavy anchor stone.",
      cord: "<strong>The cord holds tension.</strong> A blue cord ties the trunk to an anchor stone, holding the whole tree in balance against the wind. Old breaks show, owned and healed.",
      art: "<strong>Moyogi, the informal upright.</strong> The trunk curves but keeps its centre of gravity; wabi-sabi lets the scars stay visible, and the old breaks are mended in gold, like kintsugi." },
    "construct-aware": { alt: "An old twisting tree on bare paper with printer's registration marks at the corners, a dark indigo cord fraying into loose fibres across it.",
      cord: "<strong>The cord frays.</strong> An indigo cord comes apart into raw fibres in the open paper. The story that held it together shows its threads.",
      art: "<strong>The print shows its making.</strong> The registration marks printers use to line up the blocks are left in the corners: it is a tree, and it says out loud that it is a picture of one." },
    unitive: { alt: "A tree with no ink at all, pressed into the paper so it shows only by how light falls across it, and a loose violet cord resting on the ground, tied to nothing.",
      cord: "<strong>The cord rests.</strong> A violet cord lies loose on the ground, tied to nothing, binding nothing.",
      art: "<strong>Karazuri, blind embossing.</strong> A carved block pressed into damp paper with no ink: the tree is made only of the paper's own relief. Drag across it to move the light." }
  };
  var TREE = {"diplomat": "<strong>The thicket.</strong> <em>Am I still one of us?</em> No single trunk to point to: saplings grown so close that each stands because the others do. The self here is made of its relationships.", "expert": "<strong>The rigid pine.</strong> <em>Am I right?</em> Straight, distinct branches that don’t overlap, standing apart from the grove. Strength without give: it stands out by being right, and it can’t bend, only break.", "achiever": "<strong>The cloud-pruned tree.</strong> <em>Am I living up to what I believe in?</em> Tall and symmetrical, every branch shaped into a planned pad. A self that writes its own standard and keeps working to hold the shape; resting can feel like the shape slipping.", "pluralist": "<strong>The weeping willow.</strong> <em>Who am I to say?</em> Branches that bend to the ground and sway with every wind, with no single centre. Open to every view, it moves beautifully, and struggles to find a place to stand.", "strategist": "<strong>The moyogi bonsai.</strong> <em>Given all of this, what will I do?</em> A curving trunk that keeps its centre of gravity, the scars of old storms still visible. It holds the pine’s structure and the willow’s give together, on behalf of the whole.", "construct-aware": "<strong>The tree that shows its making.</strong> <em>And who is the one who knows all this?</em> Layers slightly off-register, edges peeling into the blank paper. Every map, the story of the self included, is seen as made.", "unitive": "<strong>The tree of empty space.</strong> <em>What is happening, just now?</em> Drawn by what surrounds it rather than by ink; the weather passes straight through it. It doesn’t have to make meaning in order to be."};
  Object.keys(TREE).forEach(function (k) { if (SP[k]) SP[k].tree = TREE[k]; });

  function unitiveSvg() {
    var seed = 7; function sr() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var trunk = '<path d="M300 372 C296 330 306 300 294 262 C284 230 304 200 298 160" stroke-width="22"/><path d="M297 312 C258 298 222 276 186 244" stroke-width="11"/><path d="M298 262 C338 246 380 222 418 190" stroke-width="11"/><path d="M294 214 C268 196 244 172 226 140" stroke-width="7"/><path d="M299 196 C326 176 344 150 352 118" stroke-width="7"/><path d="M190 246 C168 232 150 230 128 234" stroke-width="5"/><path d="M414 192 C436 182 456 184 478 192" stroke-width="5"/>';
    var pads = "", P = [[176, 232, 62, 26], [128, 226, 34, 15], [226, 132, 48, 22], [298, 140, 62, 30], [352, 110, 44, 20], [420, 180, 60, 26], [478, 184, 32, 14], [258, 186, 38, 17], [340, 206, 38, 17]];
    P.forEach(function (p) { for (var k = 0; k < 9; k++) pads += '<ellipse cx="' + (p[0] + (sr() - 0.5) * p[2] * 1.1).toFixed(1) + '" cy="' + (p[1] + (sr() - 0.5) * p[3] * 0.7).toFixed(1) + '" rx="' + (p[2] * (0.3 + sr() * 0.22)).toFixed(1) + '" ry="' + (p[3] * (0.36 + sr() * 0.26)).toFixed(1) + '"/>'; });
    var shape = '<g id="un-tree"><g fill="none" stroke="currentColor" stroke-linecap="round">' + trunk + '</g><g fill="currentColor">' + pads + '</g><path d="M150 374 C230 362 370 362 450 374" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/></g>';
    return '<svg class="vz-svg un-svg" viewBox="0 0 600 400" role="img" aria-label="' + e(SP.unitive.alt) + '"><defs>' +
      '<filter id="un-pap"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .38  0 0 0 .07 0"/></filter>' +
      '<filter id="un-soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.6"/></filter>' + shape + '</defs>' +
      '<rect width="600" height="400" fill="#EDE7DA"/><rect width="600" height="400" filter="url(#un-pap)"/>' +
      '<use href="#un-tree" class="un-sh" style="color:rgba(96,78,52,.5)" filter="url(#un-soft)" transform="translate(2.4 2.4)"/>' +
      '<use href="#un-tree" class="un-hi" style="color:rgba(255,253,248,.95)" filter="url(#un-soft)" transform="translate(-2.4 -2.4)"/>' +
      '<use href="#un-tree" style="color:#ECE5D7"/>' +
      '<path class="un-cord" d="M236 382 C252 396 292 398 316 390 C340 382 336 371 316 373 C294 377 278 390 296 398 C316 406 354 400 372 390" fill="none" stroke="#7E62B0" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>' +
      '<rect class="un-hit" width="600" height="400" fill="transparent"/></svg>';
  }
  R.plate = {
    html: function (id) {
      var s = SP[id]; if (!s) return "";
      var pic = id === "unitive" ? unitiveSvg() : '<img class="pl-img" src="' + IMG + "s-" + id + '.webp" alt="' + e(s.alt) + '" width="1200" height="800" decoding="async">';
      var ctl = btn("tree", "The tree", true) + btn("art", "The art form", false) + btn("cord", "The cord", false);
      return fig("plate", id, '<div class="pl-box">' + pic + "</div>", (s.tree || s.cord) + " " + TAG.i, (id === "unitive" ? "Drawn in code for this app, the way the other stages' paintings were described. " : CREDIT + " ") + "Each stage has its own art form; one silk cord runs through all seven, in the stage's colour. " + TAG.i, { ctl: ctl });
    },
    mount: function (f, id) {
      var s = SP[id], cap = f.querySelector(".vz-cap");
      f.addEventListener("click", function (ev) { var t = ev.target.closest("[data-vact]"); if (!t) return; var a = t.getAttribute("data-vact"); if (a !== "cord" && a !== "art" && a !== "tree") return; f.querySelectorAll('[data-vact="cord"],[data-vact="art"],[data-vact="tree"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === t)); }); cap.innerHTML = s[a] + " " + TAG.i; });
      if (id !== "unitive") return;
      var svg = f.querySelector("svg"), sh = f.querySelector(".un-sh"), hi = f.querySelector(".un-hi"), hit = f.querySelector(".un-hit"), az = 225;
      function set(v) { az = v; var r = v * Math.PI / 180, dx = (-Math.cos(r) * 2.6).toFixed(2), dy = (-Math.sin(r) * 2.6).toFixed(2); sh.setAttribute("transform", "translate(" + dx + " " + dy + ")"); hi.setAttribute("transform", "translate(" + (-dx) + " " + (-dy) + ")"); }
      H.drag(hit, svg, function (p) { set(120 + (p[0] / 600) * 240); cap.innerHTML = "<strong>Only the light changed.</strong> The tree was there the whole time, made of the same paper as everything around it. " + TAG.i; });
      svg.setAttribute("tabindex", "0"); svg.addEventListener("keydown", function (ev) { var k = { ArrowRight: 20, ArrowLeft: -20 }[ev.key]; if (k) { ev.preventDefault(); set(Math.max(120, Math.min(360, az + k))); } });
      if (!RM) { var t0 = 0, idle = true; hit.addEventListener("pointerdown", function () { idle = false; }); H.addTick(function (t) { if (!idle) return; if (!t0) t0 = t; set(225 + Math.sin((t - t0) / 2600) * 40); }); }
    }
  };

  /* ---------- where the paintings go ---------- */
  var prevHero = R.__hero;
  R.__hero = function (kind, id) {
    if (kind === "worldart") return V.html("paint", id);
    if (kind === "stageart") return V.html("plate", id);
    return prevHero(kind, id);
  };
  V.tile = function (id) { return R.paint.tile(id); };
  V.bleed = function (id) { return R.paint.bleed(id); };

  /* ---------- dignity paintings ---------- */
  var DP = {
    identity: ["Boro and sashiko", "A patched indigo cloth hung between two pines in the wind: every patch a season, every repair stitched in plain sight. Identity as a mended, lived history.", "Two travellers face to face on a misty ridge, their clothes patched and stitched in gold, the threads between them weaving their histories together."],
    inclusion: ["Karesansui and ishigumi", "A dry garden in a misty bamboo grove: stones of every shape held in one circle of raked gravel. Take one away and the whole falls out of balance.", "Four very different people sit and stand in one clearing; gold ripples raked around them circle every figure equally."],
    safety: ["The tea house and its low door", "A small tea house in a slashing storm, its low door open and warm light spilling out. Inside, everyone leaves their swords at the threshold.", "At the low door of a tea house in the storm, one person kneels to enter while another welcomes them, both unarmed; gold light fills the room."],
    acknowledgment: ["Kintsugi", "A broken tea bowl on a riverbank, every crack traced in gold. The break is not hidden; it is honoured.", "On a dusk riverbank one person slumps under visible cracks while a companion sits close, a hand at their back; gold flows from the gesture into the cracks."],
    recognition: ["Kinpaku and the gold screen", "A gold-leaf folding screen standing in a dark, ruined hall, catching what little light there is and giving it back.", "In a dark hall, one person steps back so that gold light falls on a quiet figure whose work no one noticed."],
    fairness: ["Kigumi, the nail-free joint", "A timber bridge across a chasm, every joint locked without nails, the load shared evenly along a straight carpenter's line.", "Two people carry one long golden beam across a chasm together, the weight shared between them."],
    benefit: ["Yohaku, generous empty space", "A green willow branch reaching out of a dark mist into open white paper. The empty space leaves room for another reading.", "A figure stands in the open white beside a willow, holding out gold threads toward someone half-hidden in the dark mist."],
    understanding: ["The ensō window", "A circle of clear water rising out of a stormy ink sea, a calm sky visible through its centre.", "Two people stand inside one glowing gold circle above stormy waves, seeing through the same window."],
    independence: ["Suiseki, the viewing stone", "A rugged viewing stone resting on its carved base in a hard wind: unpropped, held by its own centre of gravity.", "One figure stands rooted, gold roots spreading from their feet into the hill, while another watches from a respectful distance."],
    accountability: ["Yakisugi, charred cedar", "A charred cedar pillar standing in a burned forest: the fire faced and turned into a surface that lasts.", ""]
  };
  R.dgart = {
    html: function (id) {
      var d = DP[id]; if (!d) return "";
      var ctl = d[2] ? btn("dgswap", "See it between people", false) : "";
      return fig("dgart", id, '<div class="dg-box"><img class="dg-img" src="' + IMG + "d-" + id + '.webp" alt="' + e(d[1]) + '" width="960" height="540" loading="lazy" decoding="async"></div>', "<strong>" + e(d[0]) + ".</strong> " + e(d[1]) + " " + TAG.i, "", { ctl: ctl || null });
    },
    mount: function (f, id) {
      var d = DP[id], img = f.querySelector(".dg-img"), cap = f.querySelector(".vz-cap"), on = false;
      f.addEventListener("click", function (ev) { var t = ev.target.closest('[data-vact="dgswap"]'); if (!t) return; on = !on; t.setAttribute("aria-pressed", String(on)); t.textContent = on ? "See the object" : "See it between people"; img.src = IMG + (on ? "g-" : "d-") + id + ".webp"; img.alt = on ? d[2] : d[1]; cap.innerHTML = "<strong>" + e(d[0]) + ".</strong> " + e(on ? d[2] : d[1]) + " " + TAG.i; });
    }
  };
  R.dgscene = {
    html: function (id) {
      var d = DP[id]; if (!d) return "";
      var txt = d[2] || d[1];
      return fig("dgscene", id, '<div class="dg-box"><img class="dg-img" src="' + IMG + (d[2] ? "g-" : "d-") + id + '.webp" alt="' + e(txt) + '" width="1120" height="630" decoding="async"></div>', "<strong>" + e(d[0]) + ".</strong> " + e(txt) + " " + TAG.i, "");
    }
  };
})();

/* PsyDev drawings, part 4: the seven stage trees and the ten weathers.
   Each stage gets the kind of tree from its painting (one size, one ground line, the cord in the stage's colour).
   The orchard's weather is now the Ten Worlds: a front of weather crosses the trees and each tree meets it in its
   own way. Replaces the blossom-tree inkTree and the four sky weathers. Never reads or changes saved state. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, fig = H.fig, btn = H.btn, TAG = H.TAG;
  var RM = H.RM();
  function X() { return V.ctx(); }
  function f(n) { return (+n).toFixed(1); }
  function srng(seed) { var s = (seed * 2654435761) >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  var INK = "var(--e-trunk)", G1 = "var(--o-g1)", G2 = "var(--o-g2)", G3 = "var(--o-g3)", G4 = "var(--o-g4)", VERM = "var(--o-verm)";

  /* ---------- shared definitions, once per page ---------- */
  (function defs() {
    if (document.getElementById("o4-defs")) return;
    var d = document.createElement("div");
    d.innerHTML = '<svg id="o4-defs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>' +
      '<filter id="o4-brush" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      '<filter id="o4-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".7"/></filter>' +
      '<radialGradient id="o4-mist"><stop offset="0" style="stop-color:var(--e-mist);stop-opacity:.95"/><stop offset=".6" style="stop-color:var(--e-mist);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--e-mist);stop-opacity:0"/></radialGradient>' +
      '<radialGradient id="o4-sun"><stop offset="0" style="stop-color:var(--o-verm);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--o-verm);stop-opacity:0"/></radialGradient>' +
      '<radialGradient id="o4-storm"><stop offset="0" style="stop-color:var(--o-g1);stop-opacity:.85"/><stop offset=".6" style="stop-color:var(--o-g2);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--o-g2);stop-opacity:0"/></radialGradient>' +
      '<linearGradient id="o4-wxg" x1="-130" y1="0" x2="130" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000"/><stop offset=".22" stop-color="#fff"/><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>' +
      '<mask id="o4-wxm" maskUnits="userSpaceOnUse" x="-140" y="-60" width="280" height="420"><rect x="-140" y="-60" width="280" height="420" fill="url(#o4-wxg)"/></mask>' +
      unDef() + "</defs></svg>";
    document.body.appendChild(d.firstChild);
  })();
  function unDef() {
    var P = [[-21, -56, 6.5, 2.8], [-16, -52, 5, 2.2], [22, -64, 6.5, 2.8], [17, -60, 5, 2.2], [0, -72, 6, 2.6], [-4, -66, 4.5, 2], [-9, -44, 5.5, 2.4], [10, -50, 5.5, 2.4]], pads = "";
    P.forEach(function (p) { pads += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + p[3] + '"/>'; });
    return '<g id="o4-un"><g fill="none" stroke="currentColor" stroke-linecap="round"><path d="M0 0 C-2 -18 4 -30 0 -44" stroke-width="3.4"/><path d="M1 -28 C-9 -34 -15 -44 -19 -54" stroke-width="2.4"/><path d="M1 -38 C11 -44 17 -52 21 -62" stroke-width="2.2"/><path d="M0 -44 C-2 -54 2 -62 0 -70" stroke-width="2.4"/></g><g fill="currentColor">' + pads + "</g></g>";
  }

  /* ---------- small brush pieces ---------- */
  function tp(d, w, col, ex) { return '<path d="' + d + '" stroke="' + (col || INK) + '" stroke-width="' + w + '" fill="none" stroke-linecap="round"' + (ex || "") + "/>"; }
  function te(x, y, rx, ry, fill, op) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + (fill || G1) + '" opacity="' + (op == null ? 0.9 : op) + '"/>'; }
  function mist(cx, cy, rx, ry, op) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#o4-mist)" opacity="' + (op || 1) + '"/>'; }
  function regMark(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="2.2" fill="none" stroke="' + G2 + '" stroke-width=".7"/><path d="M' + (x - 5) + " " + y + " H" + (x + 5) + " M" + x + " " + (y - 5) + " V" + (y + 5) + '" stroke="' + G2 + '" stroke-width=".7" fill="none"/>'; }
  function maple(x, y, rot, sc) { return '<path transform="translate(' + f(x) + " " + f(y) + ") rotate(" + f(rot) + ") scale(" + sc + ')" d="M0 -8 L2 -4 L6 -6 L4 -1 L8 0 L4 3 L5 7 L0 5 L-5 7 L-4 3 L-8 0 L-4 -1 L-6 -6 L-2 -4Z" fill="' + VERM + '" opacity=".92"/>'; }
  function cord(i) { var g = X().C.stages[i]; return "var(--k-" + (g && g.tint || "kurenai") + ")"; }

  /* ---------- the seven trees ---------- */
  var NAMES = ["a thicket of saplings bound together by a red cord", "a rigid pine pinned straight by orange cords", "a cloud-pruned garden tree braced by yellow ropes from a central pole", "a weeping willow with loose green threads", "a windswept pine tied to an anchor stone by a blue cord", "an old twisting tree with printer's registration marks and a fraying indigo cord", "a tree pressed into the paper with no ink, a violet cord loose on the ground"];
  function treeKind(i) {
    var s = "", p = "", r = srng(i * 31 + 5), k, c = cord(i);
    if (i === 0) {
      var B = [-12, -6, 0, 6, 12], T = [9, -13, 14, -6, 2], Hh = [60, 70, 62, 72, 66];
      B.forEach(function (b, j) { s += tp("M" + b + " 0 C" + b + " -20 " + f((b + T[j]) / 2) + " -" + f(Hh[j] * 0.55) + " " + T[j] + " -" + Hh[j], 2 + (j % 2) * 0.5); });
      T.forEach(function (t, j) { for (k = 0; k < 4; k++) s += '<circle cx="' + f(t + (r() - 0.5) * 9) + '" cy="' + f(-Hh[j] + (r() - 0.5) * 8) + '" r="' + f(1.5 + r() * 1.4) + '" fill="' + G2 + '"/>'; });
      s += tp("M-17 -14 C-9 -26 -2 -6 6 -22 S16 -34 8 -42 S-12 -46 -9 -34", 1.6, c) + tp("M-15 -24 C-6 -30 4 -14 12 -26", 1.3, c);
      p = mist(0, -3, 30, 7, 0.95);
    } else if (i === 1) {
      s += tp("M0 0 L0 -72", 3.4);
      [[-16, 18, 15], [-30, 15, 13], [-44, 16, 14], [-58, 10, 9]].forEach(function (b) {
        var y = b[0]; s += tp("M0 " + y + " L" + (-b[1]) + " " + (y - 2), 1.8) + tp("M0 " + y + " L" + b[2] + " " + (y - 2), 1.8);
        [-b[1], b[2]].forEach(function (x) { s += tp("M" + x + " " + (y - 2) + " l0 -5 M" + x + " " + (y - 2) + " l-3 -4 M" + x + " " + (y - 2) + " l3 -4", 1); });
      });
      s += tp("M0 -72 l0 -5 M0 -72 l-3 -4 M0 -72 l3 -4", 1);
      s += tp("M0 -62 L-23 0 M0 -62 L23 0 M0 -38 L-13 0 M0 -38 L13 0", 1.1, c) + tp("M-23 0 l0 4 M-13 0 l0 4 M13 0 l0 4 M23 0 l0 4", 1.6);
      p = te(0, 1, 26, 3.4, G3, 0.8);
    } else if (i === 2) {
      s += tp("M0 0 C-3 -18 4 -28 -2 -42 C-6 -52 2 -60 0 -68", 3.6) + tp("M0 0 L0 -82", 1, INK, ' opacity=".55"');
      var PD = [[-13, -24, 12, 4.6], [14, -34, 11, 4.2], [-9, -46, 12, 4.6], [10, -57, 10, 3.8], [0, -70, 8, 3.2]];
      PD.forEach(function (q) { s += tp("M0 " + (q[1] + 7) + " L" + q[0] + " " + q[1], 1.6); });
      PD.forEach(function (q) { s += te(q[0], q[1], q[2], q[3], G1, 0.88); });
      PD.forEach(function (q) { s += tp("M0 -82 L" + (q[0] + (q[0] > 0 ? q[2] * 0.8 : -q[2] * 0.8)) + " " + q[1], 0.9, c); });
      p = te(0, 1, 24, 3, G3, 0.85);
    } else if (i === 3) {
      s += tp("M-4 0 C-8 -22 -4 -40 6 -50", 3) + '<g class="o4-str">';
      for (k = 0; k < 13; k++) { var sx = -18 + k * 3.4, sy = -52 - Math.sin(k / 12 * Math.PI) * 9, len = 26 + r() * 18, dx = (r() - 0.5) * 5;
        s += tp("M" + f(sx) + " " + f(sy) + " Q" + f(sx + dx * 0.5) + " " + f(sy + len * 0.5) + " " + f(sx + dx) + " " + f(sy + len), 0.9, k % 3 === 0 ? G2 : c, ' opacity=".9"'); }
      s += "</g>" + tp("M-20 -8 q5 -7 11 -2", 0.9, c, ' stroke-dasharray="3 2"') + tp("M14 -12 q6 -6 12 0", 0.9, c, ' stroke-dasharray="3 2"') + tp("M-6 -4 q5 -4 10 1", 0.8, c, ' stroke-dasharray="2 2"');
      p = te(0, 1, 26, 3.2, G4, 0.9) + '<ellipse cx="4" cy="2" rx="13" ry="1.4" fill="none" stroke="' + G3 + '" stroke-width=".7"/>';
    } else if (i === 4) {
      p = '<path d="M-24 1 Q-16 -9 -3 -8 Q9 -12 24 1Z" fill="' + G2 + '"/>';
      s += tp("M-4 -8 C-9 -24 -3 -36 6 -46 C11 -53 17 -55 22 -51", 3.8) + tp("M3 -34 L22 -36", 1.8) + tp("M0 -24 L19 -29", 1.6) + tp("M8 -48 L24 -58", 1.6) + tp("M5 -42 L-6 -52", 1.4);
      [[22, -37, 8, 2.8], [19, -30, 7, 2.6], [25, -58, 7, 2.6], [-6, -53, 6, 2.4], [21, -52, 7, 2.6]].forEach(function (q) { s += te(q[0], q[1], q[2], q[3], G1, 0.9); });
      s += tp("M-6 -18 l3 1 M-3 -30 l4 -1", 1, "var(--e-sky2)") + tp("M-5 -20 L-2 -23 M-6 -24 L0 -27 M-4 -20 L-17 -5", 1.5, c) + te(-18, -3, 6, 4, G1, 1);
    } else if (i === 5) {
      s += tp("M0 0 C6 -14 -8 -26 2 -38 C10 -48 -6 -56 0 -68", 3.2) + tp("M2 -38 C12 -42 18 -50 20 -58", 1.6) + tp("M-3 -30 C-12 -34 -18 -42 -17 -50", 1.5) + tp("M-1 -56 C-9 -60 -12 -66 -11 -72", 1.3) + tp("M0 -60 C8 -64 12 -68 12 -74", 1.3) + tp("M20 -58 l4 -4 M20 -58 l-3 -5 M-17 -50 l-5 -3 M-17 -50 l2 -5", 0.9);
      s += tp("M-3 -22 C5 -17 11 -19 17 -14", 1.5, c);
      for (k = 0; k < 6; k++) s += tp("M17 -14 l" + f(4 + r() * 5) + " " + f((k - 2.5) * 2.2), 0.55, c, ' opacity=".85"');
      p = te(0, 1, 22, 2.6, G3, 0.7) + regMark(-23, -78) + regMark(23, -78);
    } else {
      p = '<use class="o4-ush" href="#o4-un" style="color:var(--o-g1)" opacity=".7" filter="url(#o4-soft)" transform="translate(1.4 1.4)"/><use class="o4-uhi" href="#o4-un" style="color:var(--o-hi)" opacity=".75" filter="url(#o4-soft)" transform="translate(-1.2 -1.2)"/><use href="#o4-un" style="color:var(--o-paper)"/>' +
        tp("M-18 -1 C-10 3 -2 -4 6 0 S18 3 21 -1", 1.5, c);
    }
    return [s, p];
  }
  /* inkTree(x, base, stageIndex, tint, attrs, scale): same call as before, new trees */
  function inkTree(x, base, i, tint, attrs, sc) {
    var k = treeKind(i), s = sc || 1;
    return "<g" + (attrs || "") + '><rect x="' + f(x - 24 * s) + '" y="' + f(base - 84 * s) + '" width="' + f(48 * s) + '" height="' + f(88 * s) + '" fill="transparent"/><g transform="translate(' + x + " " + base + ") scale(" + s + ')"><g class="o4-sw">' +
      (k[0] ? '<g filter="url(#o4-brush)">' + k[0] + "</g>" : "") + "</g>" + k[1] + "</g></g>";
  }
  H.inkTree = inkTree;
  H.treeName = function (i) { return NAMES[i]; };

  /* ---------- the ten weathers ---------- */
  function ccloud(cx, cy, w) { var c = [[0, 0, 0.34], [-0.28, 0.12, 0.24], [0.3, 0.1, 0.26], [-0.12, -0.18, 0.22], [0.16, -0.16, 0.2], [-0.42, 0.24, 0.14], [0.44, 0.22, 0.15]], o = "";
    c.forEach(function (q) { o += '<circle cx="' + f(cx + q[0] * w) + '" cy="' + f(cy + q[1] * w) + '" r="' + f(q[2] * w * 0.62) + '"/>'; });
    return '<g fill="' + G3 + '" stroke="' + G1 + '" stroke-width="2">' + o + '</g><g fill="' + G4 + '">' + o + "</g>"; }
  function ptc(seed, n, mk) { var r = srng(seed), s = "", i; for (i = 0; i < n; i++) s += mk(r, i); return s; }
  function fall(r, cls, a, b, ex) { return 'style="animation:' + cls + " " + f(a + r() * (b - a)) + "s linear " + f(-r() * b) + "s infinite" + (ex || "") + '"'; }
  var TURN = ";transform-box:fill-box;transform-origin:center";
  function rainP(seed, n, a, b, w) { return ptc(seed, n, function (r) { return "<g " + fall(r, "o4r", a, b) + '><path d="M' + f(-112 + r() * 224) + " " + f(r() * 300) + ' l-7 24" stroke="' + G2 + '" stroke-width="' + w + '" fill="none"/></g>'; }); }
  function enso() { var r = srng(601), a0 = (-118 + r() * 36) * Math.PI / 180, sw = (316 + r() * 16) * Math.PI / 180, N = 90, o = [], n = [], i, t, a, rr, w;
    for (i = 0; i <= N; i++) { t = i / N; a = a0 + sw * t; rr = 70; w = 1.6 + 6 * Math.pow(1 - t, 0.8); if (t > 0.86) w *= 1 - (t - 0.86) / 0.14 * 0.8;
      o.push([(rr + w / 2) * Math.cos(a), 96 + (rr + w / 2) * Math.sin(a)]); n.push([(rr - w / 2) * Math.cos(a), 96 + (rr - w / 2) * Math.sin(a)]); }
    return '<path d="M' + o.map(function (q) { return f(q[0]) + " " + f(q[1]); }).join("L") + "L" + n.reverse().map(function (q) { return f(q[0]) + " " + f(q[1]); }).join("L") + 'Z" fill="' + INK + '" opacity=".22" filter="url(#o4-brush)"/>'; }
  var W = {
    hell: { wind: 0.35, dim: 0.3, shade: 0, name: "Whiteout blizzard", why: "Suffering with no way out in sight. A whiteout is the weather where you can't see one.",
      b: function () { return '<rect x="-120" y="-40" width="240" height="360" fill="var(--e-mist)" opacity=".38"/>' + ptc(1, 70, function (r) { return "<g " + fall(r, "o4s", 5.5, 9) + '><circle cx="' + f(-112 + r() * 224) + '" cy="' + f(r() * 300) + '" r="' + f(1.2 + r() * 1.7) + '" fill="var(--o-snow)" stroke="' + G3 + '" stroke-width=".3"/></g>'; }); } },
    hunger: { wind: 0.1, dim: 0.12, shade: 0, name: "Drought, with a mirage", why: "Wanting that's never quite satisfied. Drought is thirst the rain can't fix, and the mirage is the promise that keeps it going.",
      b: function () { var s = '<ellipse cx="0" cy="214" rx="120" ry="46" fill="url(#o4-sun)" opacity=".55"/>', i;
        for (i = 0; i < 8; i++) s += '<path d="M-62 ' + (176 + i * 10) + ' q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="' + VERM + '" stroke-width=".9" style="animation:o4h ' + f(2.6 + i * 0.3) + "s ease-in-out " + f(-i * 0.4) + 's infinite"/>';
        return s + ptc(2, 14, function (r) { return '<circle cx="' + f(-100 + r() * 200) + '" cy="' + f(170 + r() * 80) + '" r="1.3" fill="' + G2 + '" opacity=".5" style="animation:o4h ' + f(3 + r() * 3) + "s ease-in-out " + f(-r() * 4) + 's infinite"/>'; }); } },
    animality: { wind: 1, dim: 0.5, shade: 0.18, name: "Squall line", why: "Acting on impulse for what's right in front of you. A squall arrives fast and everything moves on pressure alone.",
      b: function () { return '<ellipse cx="-10" cy="26" rx="118" ry="38" fill="url(#o4-storm)"/><ellipse cx="40" cy="8" rx="84" ry="28" fill="url(#o4-storm)"/>' + rainP(3, 36, 0.8, 1.4, 0.8); } },
    anger: { wind: 0.75, dim: 0.65, shade: 0.22, name: "Thunderhead", why: "Measuring yourself against others and needing to come out ahead. A thunderhead builds by climbing, and its strike lands close to home.",
      b: function () { return ccloud(-34, 34, 84) + ccloud(34, 22, 96) + ccloud(-6, 4, 70) + '<path d="M10 54 l-8 28 l9 -2 l-11 34" fill="none" stroke="' + VERM + '" stroke-width="2.4" stroke-linejoin="round" style="animation:o4z 7s ease-in-out infinite;opacity:0"/>' + rainP(4, 26, 0.9, 1.5, 0.8); } },
    humanity: { wind: 0.15, dim: 0.1, shade: 0, name: "A mild, partly cloudy day", why: "Calm enough to think and choose. A mild day is ordinary weather in which you can see and hear each other.",
      b: function () { return '<g style="animation:o4m 16s ease-in-out infinite">' + ccloud(-40, 40, 60) + '</g><g style="animation:o4m 21s ease-in-out -6s infinite">' + ccloud(44, 56, 50) + "</g>" + '<g style="animation:o4l 15s linear -5s infinite' + TURN + '">' + maple(18, 70, 20, 1.1) + "</g>"; } },
    heaven: { wind: 0.35, dim: 0.05, shade: 0, name: "The first warm day after a long winter", why: "The joy of getting what you wanted. It's real, and it depends on conditions holding.",
      b: function () { return ptc(6, 26, function (r) { return "<g " + fall(r, "o4l", 8, 14, TURN) + '><ellipse cx="' + f(-112 + r() * 224) + '" cy="' + f(r() * 300) + '" rx="2.8" ry="1.6" fill="' + VERM + '" opacity=".85"/></g>'; }); } },
    learning: { wind: 0.28, dim: 0, shade: 0, name: "Crisp, clear autumn air", why: "Seeking to understand by learning from others. Clear autumn air carries sound and lets you see far.",
      b: function () { return '<rect x="-120" y="-40" width="240" height="360" fill="var(--e-sky1)" opacity=".16"/>' + ptc(7, 12, function (r) { return "<g " + fall(r, "o4l", 8, 13, TURN) + ">" + maple(-100 + r() * 200, r() * 280, r() * 360, 0.8 + r() * 0.4) + "</g>"; }); } },
    realization: { wind: 0.08, dim: 0.3, shade: 0, name: "Dawn mist and dew", why: "Seeing for yourself how things connect. At dawn, if you stay still, you can watch water move from cause to cause.",
      b: function () { return '<g style="animation:o4m 16s ease-in-out infinite">' + mist(-30, 150, 120, 22, 1) + mist(40, 205, 110, 16, 0.9) + '</g><g style="animation:o4m 21s ease-in-out -7s infinite">' + mist(-50, 100, 100, 14, 0.8) + mist(60, 130, 90, 12, 0.85) + "</g>" +
        ptc(8, 12, function (r) { return "<g " + fall(r, "o4s", 12, 18) + '><circle cx="' + f(-100 + r() * 200) + '" cy="' + f(r() * 300) + '" r="1.5" fill="var(--e-sky1)" stroke="' + G1 + '" stroke-width=".5"/></g>'; }); } },
    bodhisattva: { wind: 0.3, dim: 0.4, shade: 0.1, name: "Rain that falls on every plant alike", why: "Caring about others' happiness and acting on it. Rain is weather whose whole purpose is outside itself.",
      b: function () { return rainP(9, 34, 1.3, 1.9, 0.8); } },
    buddhahood: { wind: 0, dim: 0, shade: 0, name: "The sky itself", why: "Courage, wisdom and compassion present in every life. Not a better weather: the open sky every weather happens in.",
      b: function () { return '<circle cx="0" cy="96" r="84" fill="url(#o4-sun)" opacity=".45"/>' + enso(); } }
  };
  var RESP = [1, 0.12, 0.2, 1.9, 0.65, 0.8, 0];
  function wname(id) { var w = H.world(id); return w ? H.txt(w.name) : id; }
  function ids() { return X().C.worlds.map(function (w) { return w.id; }); }
  H.weather = W;

  /* ---------- the orchard ---------- */
  var XS = [36, 84, 132, 180, 228, 276, 324];
  function orchardSvg(o) {
    var uid = o.uid, Hh = 300, C = X().C;
    var mg = function (id, v) { return '<linearGradient id="' + uid + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(' + v + ')" stop-opacity=".95"/><stop offset="1" style="stop-color:var(' + v + ')" stop-opacity="0"/></linearGradient>'; };
    var lab = "Ink mountains in mist over seven trees of one size on one ground line, one kind for each way of making meaning: " + NAMES.join("; ") + ". Weather from the Ten Worlds passes over them, and each tree meets it in its own way.";
    var s = '<svg class="vz-svg o4-svg" viewBox="0 0 360 ' + Hh + '" role="group" aria-label="' + e(lab) + '"><defs>' +
      '<linearGradient id="' + uid + 'sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--e-sky1)"/><stop offset="1" style="stop-color:var(--e-sky2)"/></linearGradient>' + mg("m1", "--e-m1") + mg("m2", "--e-m2") + mg("m3", "--e-m3") + "</defs>" +
      '<rect width="360" height="' + Hh + '" fill="url(#' + uid + 'sk)"/><circle cx="262" cy="70" r="20" class="vz-sun o4-sun"/>' +
      '<path d="M0 150 L30 128 L52 138 L88 96 L118 124 L140 112 L176 132 L210 90 L238 70 L262 104 L300 92 L330 118 L360 104 V220 H0Z" fill="url(#' + uid + 'm1)"/>' +
      mist(120, 143, 200, 26, 0.75) +
      '<path d="M0 196 L22 170 C34 150 50 140 64 118 C76 138 92 150 112 176 L136 162 L160 182 L196 186 L238 150 C252 132 264 126 280 112 C296 132 316 148 334 166 L360 158 V240 H0Z" fill="url(#' + uid + 'm2)"/>' +
      mist(180, 187, 230, 28, 0.75) +
      '<path d="M0 230 C20 214 34 196 48 188 C58 202 74 216 98 228Z M360 226 C340 210 324 196 306 186 C294 204 278 218 256 230Z" fill="url(#' + uid + 'm3)"/>' +
      '<path d="M0 246 C80 240 170 248 250 242 S340 244 360 246 V' + Hh + ' H0Z" class="vz-ground"/><path d="M0 250 H360" class="vz-gline"/>' +
      '<rect class="o4-shade" width="360" height="' + Hh + '" fill="var(--e-m3)" opacity="0" pointer-events="none"/>';
    C.stages.forEach(function (g, si) {
      var a = o.nav ? ' class="vz-tree o4-tr" role="link" tabindex="0" data-act="nav" data-zoom="1" data-r="stage/' + g.id + '/glance" aria-label="The ' + e(g.name) + ': ' + e(NAMES[si]) + '"' : ' class="o4-tr"';
      s += inkTree(XS[si], 250, si, null, a);
    });
    return s + '<g class="o4-f" opacity="0" transform="translate(-300 0)" pointer-events="none"><g mask="url(#o4-wxm)" class="o4-fi"></g></g>' +
      '<g transform="translate(14 14)" class="vz-seal" aria-hidden="true"><rect width="22" height="22" rx="2"/><text x="11" y="16.5" text-anchor="middle" lang="ja">界</text></g></svg>';
  }

  /* ---------- the painted hero (Study home only): Canva paintings under the live weather ---------- */
  var PX = [25, 71, 123, 180, 240, 292, 338], STID = ["diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"];
  var EDO = {"diplomat": [103.86, 0.4516], "expert": [88.2, 0.7141], "achiever": [86.8, 0.6344], "pluralist": [84.08, 0.7406], "strategist": [98.35, 0.6234], "construct-aware": [93.02, 0.5188], "unitive": [81.98, 0.6141]};
  function edoImg(id, x) {
    var g = EDO[id]; if (!g) return ""; var hh = g[0], w = hh * g[1], x0 = Math.max(2, Math.min(358 - w, x - w / 2)), y0 = 280 - hh;
    function im(c, src) { return '<image class="' + c + '" href="img/edo/' + src + '.webp" x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hh.toFixed(1) + '" preserveAspectRatio="xMidYMax meet"/>'; }
    return im("o4-cdy", id) + im("o4-cnt", id + "-n");
  }
  function paintedSvg(o) {
    var C = X().C, lab = "A painting of seven trees in a row, one for each way of making meaning, under ink mountains in mist: " + NAMES.join("; ") + ". Weather from the Ten Worlds passes across it by itself.";
    var s = '<svg class="vz-svg o4-svg o4-psvg" viewBox="0 0 360 287.3" role="group" aria-label="' + e(lab) + '">' +
      '<rect class="o4-shade" width="360" height="287.3" fill="var(--e-m3)" opacity="0" pointer-events="none"/>';
    C.stages.forEach(function (g, si) {
      s += '<g class="vz-tree o4-hit" role="link" tabindex="0" data-act="nav" data-zoom="1" data-r="stage/' + g.id + '/glance" aria-label="The ' + e(g.name) + ': ' + e(NAMES[si]) + '">' +
        '<ellipse class="o4-gl" cx="' + PX[si] + '" cy="219" rx="19" ry="3" fill="var(--accent)" opacity="0"/><rect x="' + (PX[si] - 22) + '" y="100" width="44" height="124" fill="transparent" rx="6"/>' + edoImg(g.id, PX[si]) + '</g>';
    });
    return s + '<g class="o4-f" opacity="0" transform="translate(-300 0)" pointer-events="none"><g mask="url(#o4-wxm)" class="o4-fi"></g></g></svg>';
  }
  function paintedBox(o) {
    return '<div class="vz-orch o4-box o4-paint"><img class="o4-dy" src="img/hero-day.webp" alt="" width="1198" height="956" decoding="async"><img class="o4-nt" src="img/hero-night.webp" alt="" width="1198" height="956" decoding="async" loading="lazy">' + paintedSvg(o) +
      '<div class="vz-seal-h" aria-hidden="true" lang="ja">界</div></div>';
  }
  function stageList(C) {
    var es = C.earlyStage;
    return '<nav class="o4-stages" aria-label="The stages, the early self first">' + '<button type="button" class="o4-st o4-early" data-act="nav" data-r="stage/early/glance" style="--k:var(--muted)" aria-label="' + e(es.name) + ': where everyone begins"><span class="o4-stimg"><img class="o4-dy" src="img/st-early.webp" alt="" width="60" height="120" loading="lazy" decoding="async"><img class="o4-nt" src="img/st-early-n.webp" alt="" width="60" height="120" loading="lazy" decoding="async"></span><span class="o4-stn">' + e(es.name) + "</span></button>" + C.stages.map(function (g, si) {
      return '<button type="button" class="o4-st" data-act="nav" data-r="stage/' + g.id + '/glance" style="--k:var(--k-' + g.tint + ')" aria-label="The ' + e(g.name) + ': ' + e(NAMES[si]) + '"><span class="o4-stimg"><img class="o4-dy" src="img/st-' + g.id + '.webp" alt="" width="60" height="120" loading="lazy" decoding="async"><img class="o4-nt" src="img/st-' + g.id + '-n.webp" alt="" width="60" height="120" loading="lazy" decoding="async"></span><span class="o4-stn">' + e(g.name) + "</span></button>";
    }).join("") + "</nav>";
  }
  function capFor(id, mode) {
    var w = W[id]; if (!w) return "";
    var c = "<strong>" + e(wname(id)) + ": " + e(w.name.charAt(0).toLowerCase() + w.name.slice(1)) + ".</strong> " + e(w.why);
    if (mode === "world") c = "<strong>" + e(w.name) + ", over every tree.</strong> This world can appear at any stage. Each tree meets the same weather in its own way.";
    return c + " " + TAG.i;
  }
  R.orchard = {
    html: function (arg, o) {
      o = o || {}; arg = arg || "";
      var mode = arg === "home" ? "home" : /^w-/.test(arg) ? "world" : "cycle", uid = "o4" + arg.replace(/[^a-z0-9]/gi, "");
      var body;
      if (mode === "home") {
        body = '<div class="o4-home"><div class="o4-main">' + paintedBox({ uid: uid }) + '<p class="o4-lab" id="o4-lw">The Ten Worlds</p><div class="o4-chips" role="group" aria-labelledby="o4-lw">' + ids().map(function (id) {
          return '<button type="button" class="o4-chip" data-wx="' + id + '" data-act="nav" data-r="world/' + id + '/glance"><img src="img/wt-' + id + '.webp" alt="" width="44" height="44" loading="lazy" decoding="async"><span>' + e(wname(id)) + "</span></button>"; }).join("") + '</div></div><div class="o4-side"><p class="o4-lab">The seven stages</p>' + stageList(X().C) + "</div></div>";
      } else if (arg === "intro") body = paintedBox({ uid: uid });
      else body = '<div class="vz-orch o4-box">' + orchardSvg({ nav: o.nav, uid: uid }) + "</div>";
      var ctl = (RM ? (mode === "cycle" ? btn("o4next", "Next weather") : "") : btn("o4pause", "Pause the weather", false));
      var intro = mode === "world" ? capFor(arg.slice(2), "world") : (o.cap ? "<strong>" + o.cap + "</strong> " : "") + (mode === "home" ? "" : (o.nav ? " Tap a tree to open that stage." : "") + (RM ? "" : " Drag across the trees to move the weather."));
      var foot = o.foot != null ? o.foot : mode === "home" ? "Seven kinds of tree, one for each way of making meaning. Tap a figure to open its stage, or a world to open it. Order is not rank. " + TAG.i : "Seven kinds of tree, one size on one ground line. Each cord is its stage's colour, and each tree meets the weather in its own way. Order is not rank. " + TAG.i;
      return fig("orchard", arg, body, intro, foot, { ctl: ctl });
    },
    mount: function (fg, arg) {
      arg = arg || "";
      var mode = arg === "home" ? "home" : /^w-/.test(arg) ? "world" : "cycle", fixed = mode === "world" ? arg.slice(2) : null;
      var svg = fg.querySelector(".o4-svg"), F = svg.querySelector(".o4-f"), FI = svg.querySelector(".o4-fi"), sun = svg.querySelector(".o4-sun"), shade = svg.querySelector(".o4-shade"),
        TR = [].slice.call(svg.querySelectorAll(".o4-tr")).map(function (g) { return g.querySelector(".o4-sw"); }), STR = svg.querySelector(".o4-str"), SH = svg.querySelector(".o4-ush"), HI = svg.querySelector(".o4-uhi"),
        cap = fg.querySelector(".vz-cap"), open = fg.querySelector(".o4-open"), pb = fg.querySelector('[data-vact="o4pause"]'), nb = fg.querySelector('[data-vact="o4next"]'), chips = [].slice.call(fg.querySelectorAll(".o4-chip"));
      var L = ids(), key = "o4:" + arg, st = { sel: null, p: 1.2, vis: true, manual: false, hold: 0, drag: false, fr: 0, dirty: true, gap: 0, told: false };
      cap.setAttribute("aria-live", "off"); if (mode === "home") cap.hidden = true;
      function speak() { if (!st.told) { st.told = true; cap.setAttribute("aria-live", "polite"); } }
      function apply(t) {
        var p = Math.max(-0.2, Math.min(1.2, st.p)), x = -140 + 640 * p, act = !!st.sel && p > 0 && p < 1, env = act ? Math.sin(Math.PI * p) : 0, d = W[st.sel] || { wind: 0, dim: 0, shade: 0 }, a3 = 0;
        F.setAttribute("transform", "translate(" + f(x) + " 0)"); F.setAttribute("opacity", act ? 1 : 0);
        if (sun) sun.style.opacity = f(1 - d.dim * env); shade.setAttribute("opacity", f(d.shade * env));
        TR.forEach(function (g, i) { if (!g) return; var dx = XS[i] - x, infl = act ? Math.exp(-dx * dx / (2 * 70 * 70)) : 0, a = RM ? d.wind * infl * RESP[i] * 4 : d.wind * infl * RESP[i] * (4 + 3.2 * Math.sin(t * 2.4 + i * 1.3)); if (i === 3) a3 = a; g.setAttribute("transform", "rotate(" + f(a) + ")"); });
        if (STR) STR.setAttribute("transform", "rotate(" + f(a3 * 1.7) + " 0 -54)");
        if (SH && HI) { var ox = act ? Math.max(-1.8, Math.min(1.8, (x - XS[6]) / 55)) : -1.4; SH.setAttribute("transform", "translate(" + f(-ox) + " 1.4)"); HI.setAttribute("transform", "translate(" + f(ox) + " -1.2)"); }
      }
      function choose(id, user) {
        st.sel = id; H.mem[key] = id; FI.innerHTML = W[id].b(); st.gap = 0;
        chips.forEach(function (b) { b.classList.toggle("now", b.getAttribute("data-wx") === id); });
        if (mode === "cycle") cap.innerHTML = capFor(id, mode);
        if (open) { open.setAttribute("data-r", "world/" + id + "/glance"); open.textContent = "Open " + wname(id); open.hidden = false; }
        st.p = RM ? 0.5 : 0.08; st.dirty = true; if (user) { st.hold = performance.now() + 9000; speak(); }
        apply(0);
      }
      
      if (nb) nb.addEventListener("click", function () { choose(L[(L.indexOf(st.sel) + 1) % L.length], true); });
      /* drag the front: starts only after a sideways move, so a tap on a tree still opens it */
      var start = null;
      svg.addEventListener("pointerdown", function (ev) { start = [ev.clientX, ev.clientY, ev.pointerId]; });
      svg.addEventListener("pointermove", function (ev) {
        if (!start) return; var r = svg.getBoundingClientRect();
        if (!st.drag) { if (Math.abs(ev.clientX - start[0]) < 8 || Math.abs(ev.clientX - start[0]) < Math.abs(ev.clientY - start[1])) return; st.drag = true; try { svg.setPointerCapture(start[2]); } catch (x) {} if (!st.sel) choose(fixed || "humanity", true); speak(); }
        st.p = ((ev.clientX - r.left) * 360 / r.width + 140) / 640; st.hold = performance.now() + 9000; st.dirty = true; if (RM) apply(0);
      });
      function end() { start = null; if (st.drag) { st.drag = false; } }
      svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
      if (pb) pb.addEventListener("click", function () { st.manual = !st.manual; pb.setAttribute("aria-pressed", st.manual ? "true" : "false"); pb.textContent = st.manual ? "Play the weather" : "Pause the weather"; fg.classList.toggle("o4-held", st.manual); });
      var first = fixed || H.mem[key] || (mode === "cycle" ? L[(arg.length * 3) % L.length] : "humanity");
      if (RM) { if (mode !== "home") choose(first, false); return; }
      var io = null; if ("IntersectionObserver" in window) { io = new IntersectionObserver(function (es) { st.vis = es[0].isIntersecting; }); io.observe(svg); }
      var tm = setTimeout(function () { choose(first, false); }, 700);
      var last = 0;
      H.addTick(function (t) {
        var dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
        if (!st.sel || !st.vis || st.manual) return; t = t / 1000;
        if (!st.drag && st.p < 1.12) { st.p += dt / 10; st.dirty = true; }
        if (st.p >= 1.12 && !st.drag && performance.now() > st.hold) {
          st.gap += dt; if (st.gap > 1.4) { if (mode === "world") { st.p = 0.02; st.gap = 0; st.dirty = true; } else choose(L[(L.indexOf(st.sel) + 1) % L.length], false); }
          return;
        }
        if (!st.dirty) return; st.fr++; if (st.fr % 2) return; apply(t); if (st.p >= 1.12) st.dirty = false;
      });
      H.cleanup(function () { clearTimeout(tm); if (io) io.disconnect(); });
    }
  };
  R.orchard.opts = {};
})();

/* PsyDev drawings, part 5: painted interactions for the world emblems (Humanity, Hunger, Anger).
   Canva paintings (backdrop + cut-out pieces) moved by the same logic as the earlier drawings. Never reads or changes saved state. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, fig = H.fig, TAG = H.TAG, plain = H.plain;
  var old = R.emblem, RM = H.RM();
  var HINT = { humanity: "Tap to nudge it; watch it settle.", hunger: "Tap to fill the bowl.", anger: "Tap to stop measuring." };
  var ALT = {
    humanity: "A bamboo spirit level resting on a river stone over raked gravel, with a jade bead in its window. Tapping nudges the beam; the bead rolls and settles back to level.",
    hunger: "An empty dark bowl on cracked dry earth. Tapping lets a drop fall in; the bowl fills, then drains again at once.",
    anger: "Two tall stone columns under a storm sky with a red measuring rod between them. Each grows to outdo the other until you tap to stop the measuring."
  };
  function im(cls, src, st) { return '<img class="' + cls + '" src="img/' + src + '.webp" alt="" decoding="async" draggable="false"' + (st ? ' style="' + st + '"' : "") + ">"; }
  var SCENE = {
    humanity: function () { return im("pe-bg", "em-hum-bg") + im("pe-stone", "em-hum-stone", "left:39%;top:62%;width:22%") +
      '<div class="pe-beam" style="left:17%;top:51%;width:66%">' + im("", "em-hum-beam") + im("pe-bead", "em-hum-bead", "width:15%;left:42.5%;top:-4%") + "</div>"; },
    hunger: function () { return im("pe-bg", "em-hun-bg") + '<div class="pe-bowl" style="left:25%;top:57%;width:50%">' + im("", "em-hun-bowl") + '<span class="pe-water"></span></div>' + im("pe-drop", "em-hun-drop", "left:46.5%;top:-14%;width:7%"); },
    anger: function () { return im("pe-bg", "em-ang-bg") + im("pe-colA", "em-ang-a", "left:27%;width:9.6%") + im("pe-colB", "em-ang-b", "left:63%;width:9.2%") + im("pe-rod", "em-ang-rod", "left:48.6%;width:3%"); }
  };
  R.emblem = {
    html: function (id) {
      if (!SCENE[id]) return old.html(id);
      var w = H.world(id);
      return fig("emblem", id, '<div class="pe-box pe-' + id + '" role="img" aria-label="' + e(H.txt(w.name)) + ": " + e(ALT[id]) + '">' + SCENE[id]() + '<div class="pe-tap" data-vact="em" role="button" tabindex="0" aria-label="' + e(HINT[id].replace(/\.$/, "")) + '"></div><span class="pe-k" lang="ja" aria-hidden="true">' + e(w.kanji) + "</span></div>",
        "<strong>" + plain(w.glance.line) + "</strong> " + e(HINT[id]), "One frame, one size for every world. The picture follows SGI's description; the painting and its movement are this app's. " + TAG.i);
    },
    mount: function (f, id) {
      if (!SCENE[id]) return old.mount(f, id);
      var w = H.world(id), cap = f.querySelector(".vz-cap"), box = f.querySelector(".pe-box"), tap = f.querySelector(".pe-tap");
      function say(t) { cap.innerHTML = "<strong>" + plain(w.glance.line) + "</strong> " + t; }
      function act(fn) { tap.addEventListener("click", fn); tap.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); fn(); } }); }
      if (id === "humanity") {
        var bm = f.querySelector(".pe-beam"), bead = f.querySelector(".pe-bead"), ang = 0, vel = 0;
        function draw() { bm.style.transform = "rotate(" + ang.toFixed(2) + "deg)"; bead.style.left = (42.5 + Math.max(-38, Math.min(38, ang * 4.2))).toFixed(1) + "%"; }
        act(function () { vel += 1.6; say("Nudged, it wobbles, then settles back to level. " + TAG.s); if (RM) { ang = 0; draw(); } });
        draw(); if (!RM) H.addTick(function () { vel += -ang * 0.04; vel *= 0.94; ang += vel; draw(); });
      } else if (id === "hunger") {
        var wa = f.querySelector(".pe-water"), dr = f.querySelector(".pe-drop"), lv = 0, fall = -1;
        function paint() { wa.style.opacity = (lv * 0.85).toFixed(3); wa.style.transform = "scaleY(" + (0.35 + lv * 0.65).toFixed(3) + ")"; }
        act(function () { lv = Math.min(1, lv + 0.55); if (RM) { paint(); } else { fall = 0; } say("It fills, and starts to drain at once. It never stays full. " + TAG.s); paint(); });
        if (RM) { lv = 0.5; paint(); } else { paint(); H.addTick(function () { if (fall >= 0) { fall += 0.035; dr.style.top = (-14 + fall * 78).toFixed(1) + "%"; dr.style.opacity = fall < 0.9 ? 1 : Math.max(0, (1 - fall) * 10); if (fall >= 1) { fall = -1; dr.style.top = "-14%"; dr.style.opacity = 0; } } else dr.style.opacity = 0; lv = Math.max(0, lv - 0.0035); paint(); }); }
      } else {
        var ca = f.querySelector(".pe-colA"), cb = f.querySelector(".pe-colB"), ha = 100, hb = 100, still = false, turn = 0;
        function pa() { [[ca, ha], [cb, hb]].forEach(function (p) { p[0].style.clipPath = "inset(" + ((1 - p[1] / 150) * 100).toFixed(1) + "% 0 0 0)"; p[0].style.transform = "translateY(0)"; }); }
        act(function () { still = !still; if (still) { ha = hb = 100; pa(); } say(still ? "Measuring stops. Both stand at their own height. " + TAG.s : "Each grows to outdo the other. " + TAG.s); });
        pa(); if (!RM) H.addTick(function () { if (still) return; turn++; if (turn % 90 === 0) { if (ha <= hb) ha = Math.min(150, hb + 12); else hb = Math.min(150, ha + 12); if (ha >= 150 && hb >= 150) ha = hb = 100; } pa(); });
      }
    }
  };
  R.emblem.opts = old.opts;
})();

/* PsyDev drawings, part 6: painted stage rings (subject / object). Canva paintings (backdrop + cut-out ring pieces) moved by the same dial as the earlier rings drawing.
   Stages without art fall back to the earlier drawing. Never reads or changes saved state. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, fig = H.fig, TAG = H.TAG, plain = H.plain, mem = H.mem, RM = H.RM();
  var old = R.rings;
  /* per stage: file stems and sizes (percent of picture width) of each ring piece */
  var ART = {
    diplomat: { name: "dip", ob: 46, su: 35, ce: 19, alt: "A golden dawn over a misty hollow. Small groups of travellers walk in from both sides toward the middle; a plum hedge with a red cord lies along the bottom." },
    expert: { name: "exp", ob: 46, su: 35, ce: 19, alt: "A pine ridge at sunrise. Small groups of students walk a stone path and study together; a tall pine frames the left." },
    achiever: { name: "ach", ob: 46, su: 35, ce: 19, alt: "Terraced hills at sunrise with trimmed pines; small groups of gardeners tend the trees together." },
    pluralist: { name: "plu", ob: 46, su: 35, ce: 19, alt: "A wide river at sunrise between two willows; small groups of people talk on both banks." },
    strategist: { name: "str", ob: 46, su: 35, ce: 19, alt: "A windswept headland at sunrise; a group unrolls a map together beneath a twisted pine." },
    "construct-aware": { name: "ca", ob: 46, su: 35, ce: 19, alt: "A frosty hillside at first light; a bare plum tree, a trio of walkers and a pair sitting together." },
    unitive: { name: "uni", ob: 46, su: 35, ce: 19, alt: "A luminous white relief meadow at sunrise; people walk in pairs across the snow beside a pale tree." }
  };
  function im(cls, src, st) { return '<img class="' + cls + '" src="img/' + src + '.webp" alt="" decoding="async" draggable="false"' + (st ? ' style="' + st + '"' : "") + ">"; }
  function piece(cls, a, k, w) { return im("pr-" + cls, "sr-" + a.name + "-" + k, "width:" + w + "%"); }
  R.rings = {
    html: function (id) {
      var a = ART[id]; if (!a) return old.html(id);
      var g = H.stage(id), v = H.M("rings:" + id, 0), center = H.wrap(H.first(g.glance.cantSee), 13).slice(0, 4), CY = 132.4;
      var s = '<div class="pr-box" role="group" aria-label="Concentric rings for the ' + e(g.name) + ". Outer ring: what it can look at. Middle ring: what it is inside of. Center: what it cannot yet see, " + e(H.first(g.glance.cantSee)) + '. A handle moves the boundary outward. ' + e(a.alt) + '">' +
        im("pr-bg", "sr-" + a.name + "-bg") + piece("ob", a, "ob", a.ob) + piece("su", a, "su", a.su) + piece("ce", a, "ce", a.ce) +
        '<svg class="pr-svg vz-svg" viewBox="0 0 360 270" aria-hidden="false">' +
        '<circle cx="180" cy="' + CY + '" r="112" class="pr-h"/>' +
        '<text class="pr-l" x="180" y="15" text-anchor="middle">what it can look at</text>' +
        '<text class="pr-l pr-sl" x="180" y="38" text-anchor="middle">what it is inside of</text>' +
        '<text class="pr-t" x="180" y="' + (CY + 2 - (center.length - 1) * 4.5) + '" text-anchor="middle">' + center.map(function (l, i) { return '<tspan x="180" dy="' + (i ? 9 : 0) + '">' + e(l) + "</tspan>"; }).join("") + "</text>" +
        '<g class="vz-hnd" tabindex="0" role="slider" aria-label="Move the boundary between what it is inside of and what it can look at" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(v * 100) + '"><circle class="hit" r="26"/><circle class="ring" r="9"/></g></svg></div>';
      return fig("rings", id, s, "", "Drag the handle outward. The rings are this app's drawing of what a way of seeing is inside of and what it can look at; the handle is a design, not a measure. The painting is this app's. " + TAG.i);
    },
    mount: function (f, id) {
      var a = ART[id]; if (!a) return old.mount(f, id);
      var g = H.stage(id), box = f.querySelector(".pr-box"), svg = f.querySelector(".pr-svg"), CE = f.querySelector(".pr-ce"), SU = f.querySelector(".pr-su"), Sl = f.querySelector(".pr-sl"), T0 = f.querySelector(".pr-t"), hd = f.querySelector(".vz-hnd"), cap = f.querySelector(".vz-cap"), CY = 132.4, touched = false;
      function set(v) {
        v = Math.max(0, Math.min(1, v)); mem["rings:" + id] = v;
        var rb = 34 + v * 28, hx = 180 + rb * 0.4226, hy = CY - rb * 0.9063;
        CE.style.width = (rb * 2 / 360 * 100).toFixed(2) + "%"; CE.style.opacity = (1 - v * 0.45).toFixed(2);
        SU.style.opacity = (1 - v * 0.6).toFixed(2); Sl.style.opacity = Math.max(0, 1 - v * 1.6);
        T0.style.opacity = v > 0.55 ? Math.max(0, 1 - (v - 0.55) * 3) : 1;
        hd.setAttribute("transform", "translate(" + hx.toFixed(1) + " " + hy.toFixed(1) + ")"); hd.setAttribute("aria-valuenow", Math.round(v * 100));
        cap.innerHTML = v < 0.15 ? "<strong>What it can't yet see:</strong> " + plain(g.glance.cantSee) + " " + TAG.s : v > 0.85 ? "<strong>Pulled into view.</strong> What opens the next way of seeing: " + plain(g.glance.next) + " " + TAG.s : "<strong>The boundary is moving.</strong> What was lived inside becomes something to look at.";
      }
      set(mem["rings:" + id]); if (!RM && !touched) hd.classList.add("idle");
      H.drag(hd, svg, function (p) { touched = true; hd.classList.remove("idle"); set((Math.hypot(p[0] - 180, p[1] - CY) - 34) / 28); });
      hd.addEventListener("keydown", function (ev) { var k = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, Home: -1, End: 1 }[ev.key]; if (k != null) { ev.preventDefault(); hd.classList.remove("idle"); set(mem["rings:" + id] + k); } });
    }
  };
})();


/* PsyDev drawings, part 7: Learning's painted emblem (the camera pulls back with the depth toggle)
   and the chanting fuel builder. Two Canva paintings; light, threads, scrolls and figures drawn live.
   Emblem state lives in memory for this visit only. Never reads or changes saved state. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, fig = H.fig, TAG = H.TAG, plain = H.plain, RM = H.RM();
  var old = R.emblem;
  /* ---------- Learning emblem ---------- */
  var W = 1200, HT = 800;
  var MID = { x: 0, y: 550, w: 1100, h: 733 }, WIDE = { x: 0, y: 0, w: 2496, h: 1664 };
  var HEADW = { x: 275, y: 953 }, HEADC = { x: 600, y: 408 }, CX0 = 150, CW = 1620;
  var LAMPC = { x: 1303, y: 773 }, HAND = { x: 360, y: 533 }, PAGE = { x: 888, y: 720 };
  var STACK = { x: 250, y: 1071 }, DOOR = { x: 468, y: 694, w: 172, h: 349 }, LAMPW = { x: 462, y: 1031 };
  var HOMES = [[330, 580], [322, 598], [375, 490], [386, 496], [470, 470], [456, 466], [560, 495], [575, 490], [610, 515], [700, 580], [690, 575], [610, 470], [640, 455], [270, 520], [300, 560], [520, 530], [735, 520], [760, 560], [420, 600], [400, 640], [650, 540], [480, 560]].map(function (p) { return { x: p[0] * 3.12, y: p[1] * 3.12 - 180 }; });
  var LS = { z: 0, lamp: 0, strokes: [], marks: [], stack: 0, door: 0, doorT: 0, lampP: { x: LAMPW.x, y: LAMPW.y }, lampTo: null, hold: false, t: 0,
    people: HOMES.map(function (h, i) { return { x: h.x, y: h.y, hx: h.x, hy: h.y, ph: i * 1.7, ix: i }; }) };
  var imgW = null, imgC = null;
  function load() { if (!imgW) { imgW = new Image(); imgW.src = "img/l-wide.webp"; imgC = new Image(); imgC.src = "img/l-close.webp"; } }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function cam(z) {
    if (z <= 1) { var k = 1 + 3 * (1 - z), w = MID.w / k, h = MID.h / k, fx = (HEADW.x - MID.x) / MID.w, fy = (HEADW.y - MID.y) / MID.h; return { x: HEADW.x - fx * w, y: HEADW.y - fy * h, w: w, h: h }; }
    var t = ease(Math.min(1, z - 1)); return { x: lerp(MID.x, WIDE.x, t), y: lerp(MID.y, WIDE.y, t), w: lerp(MID.w, WIDE.w, t), h: lerp(MID.h, WIDE.h, t) };
  }
  function toS(c, p) { return { x: (p.x - c.x) / c.w * W, y: (p.y - c.y) / c.h * HT }; }
  function toW(c, p) { return { x: c.x + p.x / W * c.w, y: c.y + p.y / HT * c.h }; }
  function bez(a, b, c, t) { return { x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * b.x + t * t * c.x, y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * b.y + t * t * c.y }; }
  var CAPS = [
    function (S) { return S.lamp >= 5 ? "The lamp is bright. What will you do with what you now understand?" : "Tap the picture: a teaching reaches you, and the lamp grows a little brighter each time."; },
    function (S) { return S.doorT > .5 && S.stack > 0 ? "Two ways to hold the same lesson. The stack adds to the room; the open door changes where the light goes." : S.doorT > .5 ? "The door opens. The same understanding, carried outside: the shape of the life changes." : S.stack > 0 ? "More scrolls, same room: knowledge added to the self as it is. " + (S.stack >= 6 ? "The stack is tall; nothing else has moved." : "Or try the door.") : "Step back and look at the room. Tap the scrolls on the deck, or the paper door."; },
    function (S) { return S.hold ? "Carried outside, what you learned draws people in." : "Hold anywhere to carry the lamp down the path. People gather where it goes; let go and they go on with their day."; }
  ];
  var ALT = "A study pavilion at dawn. Close up, a figure reads by a lamp while a teacher's hand offers a scroll. Stepping back shows the pavilion with its scrolls and paper door; stepping back again shows the whole valley, a path to the village, and people.";
  function learningHTML(id) {
    var w = H.world(id);
    return fig("emblem", id, '<div class="pe-box pe-learning" role="img" aria-label="' + e(H.txt(w.name)) + ": " + e(ALT) + '"><canvas class="pl-cv" width="' + W + '" height="' + HT + '" tabindex="0" aria-label="Touch the painting"></canvas><span class="pe-k" lang="ja" aria-hidden="true">' + e(w.kanji) + "</span></div>",
      "<strong>" + plain(w.glance.line) + "</strong> " + e(CAPS[0](LS)), "Each depth steps the camera back: inside the room, the room, the valley. Paintings made with Canva from prompts written for this app; the movement is this app's. " + TAG.i);
  }
  function learningMount(f, id) {
    load();
    var w = H.world(id), cap = f.querySelector(".vz-cap"), cv = f.querySelector("canvas"), g = cv.getContext("2d"), S = LS;
    var seg = document.querySelector('.ui-seg button[aria-pressed="true"]'), r = seg ? seg.getAttribute("data-r") || "" : "";
    var depth = /deeper$/.test(r) ? 2 : /understand$/.test(r) ? 1 : 0;
    if (RM) S.z = depth;
    cv.style.touchAction = depth === 2 ? "none" : "pan-y";
    var last = "";
    function say() { var t = CAPS[depth](S); if (t !== last) { last = t; cap.innerHTML = "<strong>" + plain(w.glance.line) + "</strong> " + e(t); } }
    function glow(x, y, rad, a, col) { var gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(" + col + "," + a + ")"); gr.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
    function drawClose(alpha, s, ox, oy) {
      if (alpha <= .01) return; g.save(); g.globalAlpha = alpha; g.drawImage(imgC, ox - HEADC.x * s, oy - HEADC.y * s, 1920 * s, 1080 * s);
      var lx = ox + (LAMPC.x - HEADC.x) * s, ly = oy + (LAMPC.y - HEADC.y) * s, fl = RM ? 1 : 1 + .06 * Math.sin(S.t * 7) + .04 * Math.sin(S.t * 13);
      g.globalCompositeOperation = "screen"; glow(lx, ly, (60 + S.lamp * 48) * s * fl, .35 + S.lamp * .09, "255,196,110"); glow(lx, ly - 10 * s, (180 + S.lamp * 90) * s, .10 + S.lamp * .05, "255,210,140");
      for (var q = 0; q < S.strokes.length; q++) {
        var st = S.strokes[q], end = Math.min(1, st.p), fade = Math.max(0, 1 - Math.max(0, st.p - 1) * 1.5), n = 30; g.lineCap = "round";
        for (var i = 1; i <= n; i++) { var a = bez(HAND, st.c, PAGE, end * (i - 1) / n), b = bez(HAND, st.c, PAGE, end * i / n), tl = i / n; g.strokeStyle = "rgba(255,214,140," + (.55 * tl * fade) + ")"; g.lineWidth = (2 + 4 * tl) * s * 1.4; g.beginPath(); g.moveTo(ox + (a.x - HEADC.x) * s, oy + (a.y - HEADC.y) * s); g.lineTo(ox + (b.x - HEADC.x) * s, oy + (b.y - HEADC.y) * s); g.stroke(); }
        var hd = bez(HAND, st.c, PAGE, end); glow(ox + (hd.x - HEADC.x) * s, oy + (hd.y - HEADC.y) * s, 40 * s, .8 * fade, "255,220,150");
      }
      g.globalCompositeOperation = "source-over";
      for (var m = 0; m < S.marks.length; m++) { var mk = S.marks[m]; g.fillStyle = "rgba(214,160,60," + (.45 * alpha) + ")"; g.beginPath(); g.ellipse(ox + (mk.x - HEADC.x) * s, oy + (mk.y - HEADC.y) * s, mk.r * s * 1.6, mk.r * s, .2, 0, 7); g.fill(); }
      g.restore();
    }
    function drawWide(c, alpha) {
      if (alpha <= .01) return; g.save(); g.globalAlpha = alpha; g.drawImage(imgW, c.x, c.y, c.w, c.h, 0, 0, W, HT); var k = W / c.w;
      var L = toS(c, LAMPW); g.globalCompositeOperation = "screen"; glow(L.x, L.y, (40 + S.lamp * 10) * k, .4, "255,196,110");
      if (S.doorT > 0) {
        var d1 = toS(c, { x: DOOR.x, y: DOOR.y }), d2 = toS(c, { x: DOOR.x + DOOR.w, y: DOOR.y + DOOR.h }), t = S.doorT;
        g.fillStyle = "rgba(255,205,130," + (.55 * t) + ")"; g.fillRect(d1.x, d1.y, (d2.x - d1.x) * t, d2.y - d1.y);
        var bm = g.createLinearGradient(d2.x, d2.y, d2.x + 500 * k, d2.y + 420 * k); bm.addColorStop(0, "rgba(255,210,140," + (.45 * t) + ")"); bm.addColorStop(1, "rgba(255,210,140,0)");
        g.fillStyle = bm; g.beginPath(); g.moveTo(d1.x, d2.y); g.lineTo(d2.x, d2.y); g.lineTo(d2.x + 620 * k * t, d2.y + 520 * k * t); g.lineTo(d1.x + 260 * k * t, d2.y + 560 * k * t); g.closePath(); g.fill();
      }
      g.globalCompositeOperation = "source-over";
      if (S.doorT > 0) { var pw = DOOR.w / 2, off = pw * S.doorT, a = toS(c, { x: DOOR.x + pw - off, y: DOOR.y }), b = toS(c, { x: DOOR.x + 2 * pw - off, y: DOOR.y + DOOR.h }); g.drawImage(imgW, DOOR.x + pw, DOOR.y, pw, DOOR.h, a.x, a.y, b.x - a.x, b.y - a.y); }
      for (var i = 0; i < S.stack; i++) {
        var row = Math.floor(i / 3), col = i % 3, p = toS(c, { x: STACK.x + 60 + col * 34 - row * 17, y: STACK.y - 8 - row * 20 }), rr = 9 * k, len = 46 * k;
        g.fillStyle = "rgba(236,224,196,.95)"; g.strokeStyle = "rgba(40,34,26,.8)"; g.lineWidth = 2 * k; g.beginPath(); g.ellipse(p.x, p.y, len / 2, rr, 0, 0, 7); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(p.x + len / 2 - 3 * k, p.y, 3 * k, rr * .9, 0, 0, 7); g.stroke();
      }
      var dz = Math.max(0, Math.min(1, S.z - 1));
      if (dz > .05) {
        g.globalAlpha = alpha * dz; var P = toS(c, S.lampP);
        g.globalCompositeOperation = "lighter"; g.save(); g.translate(P.x, P.y + 20 * k); g.scale(1, .5); glow(0, 0, 300 * k, .28, "255,170,70"); g.restore(); glow(P.x, P.y, 110 * k, .45, "255,190,100"); glow(P.x, P.y, 30 * k, .7, "255,230,170"); g.globalCompositeOperation = "source-over";
        for (var j = 0; j < S.people.length; j++) {
          var f0 = S.people[j], q = toS(c, f0), sc = k * 1.45, bob = RM ? 0 : Math.sin(f0.ph * 3) * 1.2 * sc;
          g.fillStyle = "rgba(60,54,44,.18)"; g.beginPath(); g.ellipse(q.x, q.y + sc, 6 * sc, 2 * sc, 0, 0, 7); g.fill();
          g.fillStyle = "rgba(58,52,42,.88)"; g.beginPath(); g.arc(q.x, q.y - 21 * sc + bob, 3.3 * sc, 0, 7); g.fill();
          g.beginPath(); g.moveTo(q.x - 2.2 * sc, q.y - 17 * sc + bob); g.lineTo(q.x + 2.2 * sc, q.y - 17 * sc + bob); g.lineTo(q.x + 3.6 * sc, q.y - 4 * sc); g.lineTo(q.x - 3.6 * sc, q.y - 4 * sc); g.closePath(); g.fill();
          g.strokeStyle = "rgba(58,52,42,.8)"; g.lineWidth = 1.3 * sc; g.beginPath(); g.moveTo(q.x - 1.5 * sc, q.y - 4 * sc); g.lineTo(q.x - 1.8 * sc + Math.sin(f0.ph * 3) * sc, q.y); g.moveTo(q.x + 1.5 * sc, q.y - 4 * sc); g.lineTo(q.x + 1.8 * sc - Math.sin(f0.ph * 3) * sc, q.y); g.stroke();
        }
        g.fillStyle = "rgba(169,54,31,.9)"; g.fillRect(P.x - 5 * k, P.y - 9 * k, 10 * k, 14 * k); g.fillStyle = "rgba(255,226,160,.95)"; g.beginPath(); g.arc(P.x, P.y - 2 * k, 3.5 * k, 0, 7); g.fill();
      }
      g.restore();
    }
    function render() {
      if (!imgW.complete || !imgC.complete || !imgW.naturalWidth || !imgC.naturalWidth) { g.fillStyle = "#d8d2c2"; g.fillRect(0, 0, W, HT); return; }
      g.clearRect(0, 0, W, HT); var z = S.z;
      if (z < 1) {
        var c = cam(z); drawWide(c, Math.min(1, z * 1.6)); var hs = toS(c, HEADW), s0 = HT / 1080, et = ease(z), sc = s0 * (1 - .82 * et);
        drawClose(1 - ease(Math.min(1, z * 1.15)), sc, lerp((HEADC.x - CX0) * s0, hs.x, et), lerp(HEADC.y * s0, hs.y, et));
      } else drawWide(cam(z), 1);
    }
    function step(dt) {
      S.t += dt; if (RM) S.z = depth; else { var d = depth - S.z; S.z += (d > 0 ? 1 : -1) * Math.min(Math.abs(d), dt * .9); }
      for (var i = 0; i < S.strokes.length; i++) S.strokes[i].p += dt * (RM ? 99 : 1.1);
      S.strokes = S.strokes.filter(function (st) { if (st.p > 1 && !st.m) { st.m = 1; for (var j = 0; j < 3; j++) S.marks.push({ x: PAGE.x - 60 + Math.random() * 120, y: PAGE.y - 20 + Math.random() * 50, r: 2 + Math.random() * 3 }); } return st.p < 1.7; });
      if (S.marks.length > 40) S.marks.splice(0, S.marks.length - 40);
      S.doorT += (S.door - S.doorT) * (RM ? 1 : Math.min(1, dt * 2.2));
      if (S.lampTo) { var dd = Math.hypot(S.lampTo.x - S.lampP.x, S.lampTo.y - S.lampP.y), mv = RM ? dd : Math.min(dd, dt * 700); if (dd > 0) { S.lampP.x += (S.lampTo.x - S.lampP.x) / dd * mv; S.lampP.y += (S.lampTo.y - S.lampP.y) / dd * mv; } }
      S.people.forEach(function (f0) {
        f0.ph += dt; var tx = f0.hx, ty = f0.hy, sp = .5;
        if (S.hold && depth === 2) { var a = f0.ix * 2.39996, rr = 95 + (f0.ix % 4) * 40; tx = S.lampP.x + Math.cos(a) * rr; ty = S.lampP.y + Math.sin(a) * rr * .5 + 18; sp = .9; }
        if (RM) { f0.x = tx; f0.y = ty; } else { f0.x += (tx - f0.x) * Math.min(1, dt * sp); f0.y += (ty - f0.y) * Math.min(1, dt * sp); }
      });
      say();
    }
    function frame() { if (RM) { step(0); render(); } }
    var lt = 0;
    H.addTick(function (t) { var dt = lt ? Math.min(.05, (t - lt) / 1000) : 0; lt = t; step(dt); render(); });
    imgW.addEventListener("load", frame); imgC.addEventListener("load", frame); frame(); say();
    function pt(ev) { var r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * HT }; }
    function hit(c, p, rect, pad) { var a = toS(c, { x: rect.x - pad, y: rect.y - pad }), b = toS(c, { x: rect.x + rect.w + pad, y: rect.y + rect.h + pad }); return p.x >= a.x && p.x <= b.x && p.y >= a.y && p.y <= b.y; }
    function receive() { if (S.strokes.length > 4) return; S.strokes.push({ p: 0, c: { x: 560 + Math.random() * 120, y: 330 + Math.random() * 120 } }); S.lamp = Math.min(5, S.lamp + 1); }
    var downAt = null;
    cv.addEventListener("pointerdown", function (ev) {
      var p = pt(ev), c = cam(S.z); downAt = [ev.clientX, ev.clientY];
      if (depth === 2) { try { cv.setPointerCapture(ev.pointerId); } catch (x) {} S.hold = true; S.lampTo = toW(c, p); }
      frame();
    });
    cv.addEventListener("pointerup", function (ev) {
      var moved = downAt && Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 12; downAt = null;
      if (depth === 2) { S.hold = false; frame(); return; }
      if (moved) return; var p = pt(ev), c = cam(S.z);
      if (depth === 0) receive();
      else if (hit(c, p, DOOR, 40)) S.door = S.door ? 0 : 1;
      else if (hit(c, p, { x: STACK.x - 90, y: STACK.y - 90, w: 260, h: 150 }, 20)) S.stack = Math.min(9, S.stack + 1);
      frame();
    });
    cv.addEventListener("pointermove", function (ev) { if (S.hold && depth === 2) S.lampTo = toW(cam(S.z), pt(ev)); });
    cv.addEventListener("pointercancel", function () { S.hold = false; downAt = null; frame(); });
    cv.addEventListener("keydown", function (ev) {
      var k = ev.key;
      if (k === " " || k === "Enter") { ev.preventDefault(); if (depth === 0) receive(); else if (depth === 1) S.door = S.door ? 0 : 1; else { S.hold = !S.hold; } }
      else if (depth === 1 && k.toLowerCase() === "s") S.stack = Math.min(9, S.stack + 1);
      else if (depth === 2 && /^Arrow/.test(k)) { ev.preventDefault(); var dx = k === "ArrowRight" ? 120 : k === "ArrowLeft" ? -120 : 0, dy = k === "ArrowDown" ? 90 : k === "ArrowUp" ? -90 : 0; S.lampTo = { x: Math.max(60, Math.min(2440, S.lampP.x + dx)), y: Math.max(200, Math.min(1600, S.lampP.y + dy)) }; S.hold = true; }
      else return;
      frame();
    });
    window.__plS = S;
  }
  R.emblem = {
    html: function (id) { return id === "learning" ? learningHTML(id) : old.html(id); },
    mount: function (f, id) { return id === "learning" ? learningMount(f, id) : old.mount(f, id); }
  };
  /* skip the old geometric disc on Learning: the table carries it */
  var oldAfter = R.__after;
  R.__after = function (pg, heading, depth) { if (pg.kind === "world" && pg.id === "learning" && heading === "How it lives in you") return ""; return oldAfter(pg, heading, depth); };

  /* ---------- chanting fuel: confirm / contradict / continue + a determination builder ---------- */
  var picks = {};
  function cl(s) { return String(s || "").replace(/[.\s]+$/, ""); }
  function compose(F, P) {
    var out = [];
    F.rows.forEach(function (r) { var v = cl(P[r.k]); if (!v) return; var pre = r.pre || ""; if (pre && v.toLowerCase().indexOf(pre.toLowerCase()) === 0) v = v.slice(pre.length).trim(); out.push((pre ? pre + " " : "") + v + (r.post || "") + "."); });
    return out.join(" ");
  }
  R.fuel = {
    html: function (id) {
      var w = H.world(id) || H.stage(id), F = w && w.chant && w.chant.fuel; if (!F) return "";
      var P = picks[id] || (picks[id] = {}), b = App.getState().settings.term === "b";
      var h = '<div class="pf" data-vz="fuel" data-arg="' + e(id) + '" id="pg-fuel">';
      h += '<div class="pf-bridge">' + F.bridge.map(function (x) { return '<div><b>' + e(x[0]) + "</b>" + e(H.txt(x[1])) + "</div>"; }).join("") + "</div>";
      h += '<p class="pf-lede">' + (b ? "Build a determination." : "Build an intention.") + " Tap a line or write your own; they come together as one sentence.</p>";
      F.rows.forEach(function (r) {
        h += '<div class="pf-row" data-k="' + e(r.k) + '"><div class="l">' + e(r.lab) + '</div><div class="pf-chips">' +
          r.opts.map(function (o) { return '<button type="button" class="pf-chip" data-v="' + e(o) + '" aria-pressed="' + (P[r.k] === o) + '">' + e(o) + "</button>"; }).join("") +
          '</div><input class="pf-own" type="text" aria-label="' + e(r.lab) + ' in your own words" placeholder="Or in your own words" value="' + e(P[r.k] && r.opts.indexOf(P[r.k]) < 0 ? P[r.k] : "") + '"></div>';
      });
      var v = compose(F, P);
      h += '<div class="pf-vow' + (v ? "" : " empty") + '" aria-live="polite">' + (v ? e(v) : (b ? "Your determination will appear here." : "Your intention will appear here.")) + "</div>";
      h += '<div class="ui-row"><button class="ui-primary pf-go" data-act="chantWith" data-q="' + e(v) + '"' + (v ? "" : " disabled") + ">" + (b ? "Chant with this determination" : "Sit with this intention") + "</button></div></div>";
      return h;
    },
    mount: function (el, id) {
      var w = H.world(id), F = w.chant.fuel, P = picks[id] || (picks[id] = {}), b = App.getState().settings.term === "b";
      var vow = el.querySelector(".pf-vow"), go = el.querySelector(".pf-go");
      function upd() { var v = compose(F, P); vow.textContent = v || (b ? "Your determination will appear here." : "Your intention will appear here."); vow.classList.toggle("empty", !v); go.setAttribute("data-q", v); go.disabled = !v; }
      el.querySelectorAll(".pf-row").forEach(function (row) {
        var k = row.getAttribute("data-k"), own = row.querySelector(".pf-own");
        row.querySelectorAll(".pf-chip").forEach(function (c) {
          c.addEventListener("click", function () { var o = c.getAttribute("data-v"), on = P[k] !== o; P[k] = on ? o : ""; row.querySelectorAll(".pf-chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === c && on)); }); own.value = ""; upd(); });
        });
        own.addEventListener("input", function () { P[k] = own.value.trim(); row.querySelectorAll(".pf-chip").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); upd(); });
      });
    }
  };
})();

/* PsyDev drawings, part 8: painted emblems for Hell, Animality, Heaven, Realization, Bodhisattva and Buddhahood.
   One Canva painting per world; the depth toggle pulls the camera back (close, mid, wide). Light, weather,
   petals, ripples, lanterns, umbrellas and figures are drawn live. State lives in memory for this visit only. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, fig = H.fig, TAG = H.TAG, plain = H.plain, RM = H.RM();
  var old = R.emblem, CW = 1200, CH = 800;
  /* all coordinates in "units": the painting scaled to 600 wide, y measured on the uncropped painting */
  var SC = {
    hell: { y0: 130, fr: [[95, 455, 200, 133.3], [40, 330, 360, 240], [-15, 140, 630, 420]], bg: "#2a241c",
      alt: "A deep ravine before dawn. A small figure sits on a ledge with an ember cupped in their hands; high on the rim, people with lanterns stand by a path that switchbacks down." },
    animality: { y0: 30, fr: [[85, 185, 230, 153.3], [60, 150, 330, 220], [0, 30, 600, 400]], bg: "#3a3324",
      alt: "Morning at the edge of a pine forest: a deer drinks at a stream; beyond it, farmers work the rice terraces together below a village." },
    heaven: { y0: 30, fr: [[0, 40, 240, 160], [0, 170, 360, 240], [0, 30, 600, 400]], bg: "#3b3226",
      alt: "Cherry blossom viewing on a hillside: friends picnic under a great tree with a lantern, and other groups gather along a path down to a village." },
    realization: { y0: 20, fr: [[110, 215, 225, 150], [80, 150, 390, 260], [0, 20, 600, 400]], bg: "#3a3324",
      alt: "A still pond at dawn: reeds hold dewdrops, the red sun appears only as a reflection, a figure sits on the bank, and the stream flows out to fields where people work." },
    bodhisattva: { y0: 20, fr: [[150, 180, 240, 160], [20, 120, 400, 266.7], [0, 20, 600, 400]], bg: "#3a3324",
      alt: "A village lane in spring rain: a figure holds a red umbrella over an older person; a garden of pine, grasses and flowers drinks the same rain; others help along the lane." },
    hunger: { y0: 200, fr: [[110, 420, 240, 160], [0, 300, 390, 260], [0, 230, 600, 400]], bg: "#3a3324",
      alt: "A village market at morning: a figure holds an empty bowl, looking toward a stall piled with food under lanterns; further along the street, villagers share a meal at a long table." },
    anger: { y0: 280, fr: [[0, 340, 330, 220], [0, 300, 480, 320], [0, 280, 600, 400]], bg: "#3a3324",
      alt: "A windy hillside: two figures lean back on their kite strings, eyes on the sky; families and friends stand across the hill looking up." },
    humanity: { y0: 300, fr: [[60, 440, 270, 180], [20, 360, 420, 280], [0, 300, 600, 400]], bg: "#3a3324",
      alt: "Evening by a calm stream: a figure stands balanced on a stepping stone above a clear reflection; on the far bank, neighbours talk on a veranda and someone offers a hand across the stones." },
    buddhahood: { y0: 50, fr: [[60, 250, 240, 160], [20, 120, 420, 280], [0, 60, 600, 400]], bg: "#3a3324",
      alt: "A wide valley at sunrise under a ring of gold light: a figure sits upright on a hilltop; below, many small scenes at once, a storm over one hamlet, blossoms, a pavilion, people on a path." }
  };
  var ST = {}, IMG = {};
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function cam(id, z) { var F = SC[id].fr, i = z < 1 ? 0 : 1, t = ease(Math.max(0, Math.min(1, z - i))), a = F[i], b = F[i + 1]; return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), w: lerp(a[2], b[2], t), h: lerp(a[3], b[3], t) }; }
  function toS(c, x, y) { return { x: (x - c.x) / c.w * CW, y: (y - c.y) / c.h * CH }; }
  function toU(c, x, y) { return { x: c.x + x / CW * c.w, y: c.y + y / CH * c.h }; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function D(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function figure(g, x, y, s, a) { // a small faceless ink figure, feet at (x,y)
    g.save(); g.globalAlpha *= a == null ? 1 : a; g.fillStyle = "rgba(58,52,42,.9)";
    g.beginPath(); g.arc(x, y - 21 * s, 3.3 * s, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x - 2.2 * s, y - 17 * s); g.lineTo(x + 2.2 * s, y - 17 * s); g.lineTo(x + 3.8 * s, y - 2 * s); g.lineTo(x - 3.8 * s, y - 2 * s); g.closePath(); g.fill(); g.restore();
  }
  var MS = {}; // per-world modules
  function glowFn(g) { return function (x, y, r, a, col) { if (r <= 0 || a <= 0) return; var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(" + col + "," + Math.min(1, a) + ")"); gr.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; }

  /* ---------- Hell: push and the dark presses in; small acts light the ember; lanterns come down ---------- */
  var HELL_PATH = [[505, 185], [545, 240], [470, 290], [545, 335], [470, 380], [530, 425], [440, 470], [330, 515], [235, 540]];
  function pathAt(P, d) { var acc = 0; for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + l >= d) { var t = (d - acc) / l; return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), end: false }; } acc += l; } var z = P[P.length - 1]; return { x: z[0], y: z[1], end: true }; }
  MS.hell = {
    init: function () { return { tight: .45, ember: 0, press: 0, lan: [], dawn: 0 }; },
    cap: function (S, d) {
      if (d === 2) return S.lan.length ? (S.dawn > .9 ? "The light reaches the ledge. The way out of Hell runs through people, in both directions." : "Lanterns are coming down the path. Tap to send another.") : "Step all the way back: there are people on the rim. Tap to send a lantern down.";
      if (S.press > .2) return "Pushing against it, the dark presses closer. Let go.";
      return S.ember > 0 ? "One small act, and the ember grows; the walls ease a little. " + (S.ember >= 5 ? "It's still Hell, and there is light in your own hands." : "Tap again.") : (d === 1 ? "Step back: the walls, the figure, the ember. Hold to push; tap for one small act." : "Hold to push against it. Tap for one small act of control.");
    },
    step: function (S, dt, d) {
      var base = Math.max(.08, .45 - S.ember * .07 - S.dawn * .3), tgt = S.press ? 1 : base;
      S.tight += (tgt - S.tight) * Math.min(1, dt * (S.press ? .7 : 1.4));
      S.lan.forEach(function (l) { l.d += dt * 70; });
      var arrived = S.lan.filter(function (l) { return pathAt(HELL_PATH, l.d).end; }).length;
      S.dawn += (Math.min(1, arrived / 4) - S.dawn) * Math.min(1, dt * .8);
    },
    tap: function (S, d) { if (d === 2) { if (S.lan.length < 6) S.lan.push({ d: RM ? 9999 : 0, o: S.lan.length }); } else S.ember = Math.min(5, S.ember + 1); },
    hold: function (S, d, on) { if (d < 2) S.press = on ? 1 : 0; },
    draw: function (g, c, S, d, k, glow, t) {
      var F = toS(c, 178, 535), E = toS(c, 182, 533);
      // dawn from above
      if (S.dawn > .02) { var gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, "rgba(255,206,130," + (.35 * S.dawn) + ")"); gr.addColorStop(1, "rgba(255,206,130,0)"); g.globalCompositeOperation = "screen"; g.fillStyle = gr; g.fillRect(0, 0, CW, CH); g.globalCompositeOperation = "source-over"; }
      // the dark pressing in
      var r0 = Math.max(CW, CH) * (1.05 - .8 * S.tight), vg = g.createRadialGradient(F.x, F.y - 30 * k, r0 * .25, F.x, F.y - 30 * k, r0);
      vg.addColorStop(0, "rgba(12,10,8,0)"); vg.addColorStop(1, "rgba(12,10,8," + (.15 + .7 * S.tight) + ")"); g.fillStyle = vg; g.fillRect(0, 0, CW, CH);
      // ember
      var fl = RM ? 1 : 1 + .08 * Math.sin(t * 6) + .05 * Math.sin(t * 11);
      g.globalCompositeOperation = "lighter"; glow(E.x, E.y, (10 + S.ember * 9 + S.dawn * 20) * k * fl, .55 + S.ember * .06, "255,170,80"); glow(E.x, E.y, (40 + S.ember * 22) * k, .18 + S.ember * .04, "255,190,110");
      // lanterns
      S.lan.forEach(function (l, i) { var p = pathAt(HELL_PATH, l.d); if (p.end) { p = { x: 235 + 22 * (i % 3) - 10, y: 545 - 6 * Math.floor(i / 3) }; } var q = toS(c, p.x, p.y); glow(q.x, q.y, 34 * k, .6, "255,190,100"); glow(q.x, q.y, 10 * k, .9, "255,230,170"); });
      if (S.dawn > .05) glow(F.x, F.y - 20 * k, 160 * k * S.dawn, .35 * S.dawn, "255,200,120");
      g.globalCompositeOperation = "source-over";
    }
  };

  /* ---------- Animality: the window narrows when you rush and widens when you're slow or still ---------- */
  var FARM = [[440, 245], [475, 265], [535, 290], [405, 280], [510, 232], [580, 265]];
  MS.animality = {
    init: function () { return { cx: 180, cy: 300, r: 70, rt: 90, open: 0, spd: 0, still: 0, lx: null, ly: null, tx: 180, ty: 300, over: false }; },
    cap: function (S, d) {
      if (S.open > .8) return d === 2 ? "The whole valley: the farmers working together were there all along." : "Still enough, and the morning opens. Nothing was hidden; you were moving too fast to see it.";
      if (S.spd > 260) return "Rushing, the view narrows to what's right in front of you.";
      return d === 0 ? "Move slowly over the picture, or rest your finger still: the view widens. Rush, and it narrows." : d === 1 ? "Step back: the deer at the stream, and how much of the morning it can see. Slow down to widen it." : "Rest your finger still for a few seconds and the whole valley opens.";
    },
    step: function (S, dt, d) {
      S.spd *= Math.pow(.05, dt);
      if (S.over && S.spd < 60) S.still += dt; else S.still = 0;
      if (S.spd > 260) { S.rt = Math.max(40, S.rt - dt * 500); S.open = Math.max(0, S.open - dt * 1.5); }
      else if (S.over) S.rt = Math.min(430, S.rt + dt * (S.spd < 120 ? 90 : 20));
      if (S.still > 2.5) S.open = Math.min(1, S.open + dt * .8);
      S.r += (S.rt - S.r) * Math.min(1, dt * 3); S.cx += (S.tx - S.cx) * Math.min(1, dt * 4); S.cy += (S.ty - S.cy) * Math.min(1, dt * 4);
      if (RM) { S.r = S.rt; S.cx = S.tx; S.cy = S.ty; }
    },
    move: function (S, u, dt) { if (S.lx != null && dt > 0) { var v = Math.hypot(u.x - S.lx, u.y - S.ly) / dt; S.spd = Math.max(S.spd * .7, v); if (v > 4) S.still = 0; } S.lx = u.x; S.ly = u.y; S.tx = u.x; S.ty = u.y; S.over = true; },
    leave: function (S) { S.over = false; S.lx = null; },
    tap: function (S, d) { if (RM) { S.open = S.open > .5 ? 0 : 1; } },
    key: function (S) { S.open = S.open > .5 ? 0 : 1; },
    draw: function (g, c, S, d, k, glow) {
      var a = .62 * (1 - S.open); if (a > .01) {
        var p = toS(c, S.cx, S.cy), rr = S.r / c.w * CW;
        var vg = g.createRadialGradient(p.x, p.y, rr * .55, p.x, p.y, rr * 1.15); vg.addColorStop(0, "rgba(18,16,12,0)"); vg.addColorStop(1, "rgba(18,16,12," + a + ")");
        g.fillStyle = vg; g.fillRect(0, 0, CW, CH);
      }
      if (S.open > .5) { g.globalCompositeOperation = "lighter"; FARM.forEach(function (f) { var q = toS(c, f[0], f[1]); glow(q.x, q.y - 10 * k, 40 * k, .35 * (S.open - .5) * 2, "255,200,120"); }); g.globalCompositeOperation = "source-over"; }
    }
  };

  /* ---------- Heaven: blossoms stay while held; let go and they scatter; shared joy passes from group to group ---------- */
  var GROUPS = [[73, 378], [345, 330], [425, 378], [560, 300]];
  MS.heaven = {
    init: function () { return { hold: false, g: 0, pet: [], lit: 0, wave: 0, scattered: false }; },
    cap: function (S, d) {
      if (d === 2) return S.lit ? (S.lit >= GROUPS.length ? "The lantern has passed through every group. No one had to hold on for the joy to travel." : "The light passes on. Tap again.") : "Tap: the lantern passes from group to group. Shared joy travels without being held.";
      if (S.hold) return "Holding on: the blossoms stay while you hold.";
      if (S.scattered) return "Let go, and the petals scatter. The next wish is already forming.";
      return d === 1 ? "Step back: the joy under the tree is real, and it rests on the blossoms. Hold to keep them." : "Hold the picture: the blossoms stay only while you hold.";
    },
    step: function (S, dt, d) {
      S.g += ((S.hold ? 1 : 0) - S.g) * Math.min(1, dt * (S.hold ? 1.5 : .7));
      if (S.hold && !RM && S.pet.length < 70) for (var q0 = 0; q0 < 2 && Math.random() < dt * 40; q0++) S.pet.push({ x: rnd(0, 330), y: rnd(40, 260), vx: rnd(-4, 4), vy: rnd(-3, 3), a: 0, r: rnd(.6, 1.3), ph: rnd(0, 6) });
      S.pet.forEach(function (p) { p.ph += dt; if (S.hold) { p.a = Math.min(1, p.a + dt * 2); p.vx *= .96; p.vy *= .96; p.x += Math.sin(p.ph * 1.3) * dt * 3; p.y += Math.cos(p.ph) * dt * 2; } else { p.vx += dt * 40; p.vy += dt * 25; p.a -= dt * .35; } p.x += p.vx * dt; p.y += p.vy * dt; });
      S.pet = S.pet.filter(function (p) { return p.a > -.05 && p.x < 700 && p.y < 600; });
      S.wave = Math.min(S.lit, S.wave + dt * 1.2); if (RM) S.wave = S.lit;
    },
    hold: function (S, d, on) { if (on) { S.hold = true; S.scattered = false; } else if (S.hold) { S.hold = false; S.scattered = true; S.pet.forEach(function (p) { p.vx += rnd(20, 70); p.vy += rnd(-10, 20); }); } },
    tap: function (S, d) { if (d === 2) S.lit = S.lit >= GROUPS.length ? 0 : S.lit + 1; },
    draw: function (g, c, S, d, k, glow) {
      if (S.g > .02) { g.globalCompositeOperation = "screen"; var q = toS(c, 150, 150); glow(q.x, q.y, 420 * k, .25 * S.g, "255,214,226"); g.globalCompositeOperation = "source-over"; }
      S.pet.forEach(function (p) { if (p.a <= 0) return; var q = toS(c, p.x, p.y), s = 8 * k * p.r, al = Math.min(.95, p.a); g.save(); g.translate(q.x, q.y); g.rotate(p.ph); g.fillStyle = "rgba(255,244,246," + al + ")"; g.strokeStyle = "rgba(196,120,138," + (.7 * al) + ")"; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, s, s * .55, 0, 0, 7); g.fill(); g.stroke(); g.restore(); });
      if (d === 2 && S.wave > 0) {
        g.globalCompositeOperation = "lighter";
        for (var i = 0; i < GROUPS.length; i++) {
          var on = Math.max(0, Math.min(1, S.wave - i)); if (on <= 0) break; var a = toS(c, GROUPS[i][0], GROUPS[i][1]);
          glow(a.x, a.y - 10 * k, 70 * k, .45 * on, "255,200,120"); glow(a.x, a.y - 10 * k, 16 * k, .8 * on, "255,230,170");
          if (i > 0) { var b = toS(c, GROUPS[i - 1][0], GROUPS[i - 1][1]); g.strokeStyle = "rgba(255,214,140," + (.55 * on) + ")"; g.lineWidth = 3 * k; g.setLineDash([2 * k, 7 * k]); g.beginPath(); g.moveTo(b.x, b.y - 10 * k); g.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - 70 * k, lerp(b.x, a.x, on), lerp(b.y, a.y, on) - 10 * k); g.stroke(); g.setLineDash([]); }
        }
        g.globalCompositeOperation = "source-over";
      }
    }
  };

  /* ---------- Realization: a drop falls and the ripples reach the sun; trace the chain; the stream carries it out ---------- */
  var CHAIN = [[330, 170, "Mist"], [225, 228, "Dew"], [208, 322, "A drop"], [214, 350, "Ripples"], [234, 356, "The sun's reflection"], [380, 330, "The one watching"]];
  var STREAM = [[420, 252], [470, 242], [520, 237], [560, 240], [600, 236]], WORK = [[500, 243], [545, 243], [555, 280], [570, 215]];
  MS.realization = {
    init: function () { return { drop: -1, rings: [], shimmer: 0, link: 0, pulse: -1, wglow: WORK.map(function () { return 0; }) }; },
    cap: function (S, d) {
      if (d === 1) return S.link ? (S.link >= CHAIN.length ? "The chain includes the one watching. Tap to start again." : "Each link arises from the one before. Tap for the next.") : "Step back: the pond, and the one watching it. Tap to trace how one thing leads to the next.";
      if (d === 2) return S.pulse !== -1 ? "The ripple doesn't stop at the pond. It reaches the fields, and the people working them." : "Tap the pond: see how far one drop travels.";
      return S.drop >= 0 || S.rings.length ? "The drop falls, the ripples spread, and the reflected sun trembles. Nothing here happened alone." : "Tap: let the dew fall.";
    },
    step: function (S, dt, d) {
      if (S.drop >= 0) { S.drop += dt * 2.2; if (S.drop >= 1 || RM) { S.drop = -1; S.rings.push({ r: 0 }); } }
      S.rings.forEach(function (r) { r.r += dt * (RM ? 999 : 40); }); S.rings = S.rings.filter(function (r) { return r.r < 140; });
      S.shimmer = Math.max(0, S.shimmer - dt * .6); S.rings.forEach(function (r) { if (Math.abs(r.r - 22) < 4) S.shimmer = 1; });
      if (S.pulse >= 0) { S.pulse += dt * (RM ? 999 : 90); var p = pathAt(STREAM, S.pulse); WORK.forEach(function (w, i) { if (Math.hypot(w[0] - p.x, w[1] - p.y) < 45) S.wglow[i] = 1; }); if (p.end) S.pulse = -2; }
      if (S.pulse === -2) S.pulse = -3;
      S.wglow = S.wglow.map(function (v) { return Math.max(0, v - dt * .08); });
    },
    tap: function (S, d) {
      if (d === 1) { S.link = S.link >= CHAIN.length ? 0 : S.link + 1; if (S.link === 3) S.drop = 0; return; }
      S.drop = 0; if (d === 2) S.pulse = 0;
    },
    draw: function (g, c, S, d, k, glow) {
      var W0 = toS(c, 212, 348);
      if (S.drop >= 0) { var a = toS(c, 208, 322), y = lerp(a.y, W0.y, S.drop * S.drop); g.fillStyle = "rgba(235,245,250,.95)"; g.beginPath(); g.ellipse(a.x, y, 3.5 * k * 2, 5 * k * 2, 0, 0, 7); g.fill(); }
      S.rings.forEach(function (r) { var rr = r.r / c.w * CW, al = Math.max(0, 1 - r.r / 140); g.strokeStyle = "rgba(250,236,210," + (.7 * al) + ")"; g.lineWidth = 2.2 * k; g.beginPath(); g.ellipse(W0.x, W0.y, rr, rr * .32, 0, 0, 7); g.stroke(); });
      if (S.shimmer > 0) { var R0 = toS(c, 234, 356); g.globalCompositeOperation = "lighter"; glow(R0.x, R0.y, 60 * k, .45 * S.shimmer, "255,140,90"); g.globalCompositeOperation = "source-over"; }
      if (d >= 1 && S.link) {
        g.font = Math.round(15 * Math.max(.8, k)) + "px " + (getComputedStyle(document.documentElement).getPropertyValue("--serif") || "serif");
        for (var i = 0; i < Math.min(S.link, CHAIN.length); i++) {
          var p = toS(c, CHAIN[i][0], CHAIN[i][1]);
          if (i > 0) { var q = toS(c, CHAIN[i - 1][0], CHAIN[i - 1][1]); g.strokeStyle = "rgba(255,214,140,.9)"; g.lineWidth = 2.5 * k; g.setLineDash([3 * k, 6 * k]); g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(p.x, p.y); g.stroke(); g.setLineDash([]); }
          g.globalCompositeOperation = "lighter"; glow(p.x, p.y, 22 * k, .7, "255,214,140"); g.globalCompositeOperation = "source-over";
          var tw = g.measureText(CHAIN[i][2]).width, lx = Math.min(CW - tw - 16, p.x + 12), ly = p.y - 14;
          g.fillStyle = "rgba(246,240,226,.88)"; g.fillRect(lx - 6, ly - 15, tw + 12, 22); g.fillStyle = "#2b2620"; g.fillText(CHAIN[i][2], lx, ly + 1);
        }
      }
      if (d === 2) {
        g.globalCompositeOperation = "lighter";
        if (S.pulse >= 0) { var pp = pathAt(STREAM, S.pulse), s2 = toS(c, pp.x, pp.y); glow(s2.x, s2.y, 50 * k, .6, "255,214,150"); }
        WORK.forEach(function (w, i) { if (S.wglow[i] > 0) { var q = toS(c, w[0], w[1]); glow(q.x, q.y - 8 * k, 46 * k, .5 * S.wglow[i], "255,200,120"); } });
        g.globalCompositeOperation = "source-over";
      }
    }
  };

  /* ---------- Bodhisattva: the shelter widens and stays; one rain, each plant receives it; helpers multiply ---------- */
  var PLANTS = [[45, 235, "120,190,120"], [60, 300, "160,200,120"], [130, 330, "200,210,120"], [100, 350, "250,180,190"]];
  var LANE = [[350, 292], [376, 290], [412, 268], [432, 290], [470, 294], [495, 302], [522, 272]];
  MS.bodhisattva = {
    init: function () { return { hold: false, shel: 0, cloud: null, pg: PLANTS.map(function () { return 0; }), helped: 0, rain: [] }; },
    cap: function (S, d) {
      if (d === 1) return S.cloud ? "One rain, and each plant takes it in its own way: the pine, the grasses, the flowers." : "Step back: the garden beside the lane. Drag the rain over it.";
      if (d === 2) return S.helped ? (S.helped >= LANE.length ? "The whole lane is sheltering someone. It started with one umbrella." : "Another person steps out to shelter someone. Tap again.") : "Tap: someone else steps out with an umbrella.";
      return S.hold ? "Holding, the shelter widens over the other person." : S.shel > .2 ? "Let go, and the shelter stays. Care given isn't taken back." : "Hold the picture: the umbrella's shelter widens.";
    },
    step: function (S, dt, d) {
      if (S.hold && d === 0) S.shel = Math.min(1, S.shel + dt * (RM ? 9 : .6));
      if (!RM) { while (S.rain.length < 90) S.rain.push({ x: rnd(0, 1), y: rnd(-.1, 1), v: rnd(.5, .9) }); S.rain.forEach(function (r) { r.y += r.v * dt; if (r.y > 1.05) { r.y = rnd(-.1, 0); r.x = rnd(0, 1); } }); }
      if (S.cloud) PLANTS.forEach(function (p, i) { if (Math.abs(p[0] - S.cloud.x) < 55 && S.cloud.y < p[1] + 30) S.pg[i] = Math.min(1, S.pg[i] + dt * (RM ? 9 : .9)); });
      S.pg = S.pg.map(function (v) { return Math.max(0, v - dt * .03); });
    },
    hold: function (S, d, on) { S.hold = on; if (!on && d === 1) S.cloud = S.cloud; },
    drag: function (S, u, d) { if (d === 1) S.cloud = { x: u.x, y: Math.min(u.y, 300) }; },
    tap: function (S, d) { if (d === 2) S.helped = S.helped >= LANE.length ? 0 : S.helped + 1; if (d === 0 && RM) S.shel = S.shel > .5 ? 0 : 1; if (d === 1) S.cloud = S.cloud || { x: 90, y: 220 }; },
    draw: function (g, c, S, d, k, glow) {
      var U = toS(c, 238, 300), sr = (30 + 70 * S.shel) / c.w * CW;
      // rain (skips the sheltered circle)
      g.strokeStyle = "rgba(230,232,236,.35)"; g.lineWidth = 1.4;
      for (var i = 0; i < S.rain.length; i++) { var r = S.rain[i], x = r.x * CW, y = r.y * CH; if (S.shel > .05 && Math.hypot(x - U.x, (y - U.y) * 1.3) < sr) continue; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 16); g.stroke(); }
      if (RM) { g.strokeStyle = "rgba(230,232,236,.25)"; for (var j = 0; j < 40; j++) { var xx = (j * 97) % CW, yy = (j * 53) % CH; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - 3, yy + 16); g.stroke(); } }
      g.globalCompositeOperation = "lighter";
      if (S.shel > .02) glow(U.x, U.y, sr * 1.2, .32 * S.shel, "255,200,130");
      PLANTS.forEach(function (p, i) { if (S.pg[i] > .02) { var q = toS(c, p[0], p[1]); glow(q.x, q.y, 70 * k, .5 * S.pg[i], p[2]); } });
      for (var h = 0; h < S.helped; h++) { var f = LANE[h], q = toS(c, f[0], f[1]); glow(q.x, q.y - 14 * k, 42 * k, .45, "255,200,120"); }
      g.globalCompositeOperation = "source-over";
      for (var h2 = 0; h2 < S.helped; h2++) { var f2 = LANE[h2], q2 = toS(c, f2[0], f2[1] - 22); g.fillStyle = "rgba(186,58,36,.92)"; g.beginPath(); g.ellipse(q2.x, q2.y, 16 * k, 7 * k, 0, Math.PI, 0); g.fill(); g.strokeStyle = "rgba(60,40,30,.8)"; g.lineWidth = 1.4 * k; g.beginPath(); g.moveTo(q2.x, q2.y); g.lineTo(q2.x, q2.y + 18 * k); g.stroke(); }
      if (d === 1 && S.cloud) { var cq = toS(c, S.cloud.x, S.cloud.y - 40); g.fillStyle = "rgba(120,124,130,.45)"; g.beginPath(); g.ellipse(cq.x, cq.y, 120 * k, 34 * k, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(220,226,232,.6)"; g.lineWidth = 1.5; for (var m = 0; m < 14; m++) { var rx = cq.x - 100 * k + m * 15 * k, ry = cq.y + 30 * k + ((m * 37 + (S.rain[0] ? S.rain[0].y * 300 : 0)) % (60 * k)); g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 2, ry + 12 * k); g.stroke(); } }
    }
  };

  /* ---------- Buddhahood: weather passes at full strength; the steady light stays; every scene can light from within ---------- */
  var SCENES = [[160, 190], [60, 250], [250, 265], [370, 325], [440, 380], [505, 450], [545, 300], [300, 420], [600 - 40, 380]];
  MS.buddhahood = {
    init: function () { return { fronts: [], hold: false, g: .35, auto: 2, lit: [] }; },
    cap: function (S, d) {
      if (d === 2) return S.lit.length ? (S.lit.length >= SCENES.length ? "Every scene holds its own light. Nothing had to leave the valley for it." : "A light opens inside that scene. Tap another.") : "Step all the way back: storm, blossoms, market, people on the road. Tap any scene.";
      if (d === 1) return "Tap to send weather across. It passes at full strength; the steady light stays.";
      return S.hold ? "Holding steady. The weather still passes; it's met differently." : "Weather passes over the hilltop. Hold to stay steady inside it.";
    },
    step: function (S, dt, d) {
      if (d < 2 && !RM) { S.auto -= dt; if (S.auto <= 0) { S.auto = 8; S.fronts.push({ x: -120, kind: S.fronts.length % 3 }); } }
      S.fronts.forEach(function (f) { f.x += dt * 55; }); S.fronts = S.fronts.filter(function (f) { return f.x < 760; });
      S.g += ((S.hold || d === 1 ? 1 : .35) - S.g) * Math.min(1, dt * 1.2);
    },
    hold: function (S, d, on) { S.hold = on; },
    tap: function (S, d, u) {
      if (d === 1) { S.fronts.push({ x: RM ? 300 : -120, kind: S.fronts.length % 3 }); return; }
      if (d === 2 && u) { var best = -1, bd = 1e9; SCENES.forEach(function (s, i) { var dd = Math.hypot(s[0] - u.x, s[1] - u.y); if (dd < bd && S.lit.indexOf(i) < 0) { bd = dd; best = i; } }); if (best >= 0 && bd < 120) S.lit.push(best); else if (S.lit.length >= SCENES.length) S.lit = []; }
    },
    key: function (S, d) { if (d === 2) { if (S.lit.length >= SCENES.length) S.lit = []; else { for (var i = 0; i < SCENES.length; i++) if (S.lit.indexOf(i) < 0) { S.lit.push(i); break; } } } else this.tap(S, d); },
    draw: function (g, c, S, d, k, glow, t) {
      S.fronts.forEach(function (f) {
        var a = toS(c, f.x, 250), w = 150 / c.w * CW, dark = f.kind === 1 ? .38 : .26, gr = g.createLinearGradient(a.x - w, 0, a.x + w, 0);
        gr.addColorStop(0, "rgba(40,44,52,0)"); gr.addColorStop(.5, "rgba(40,44,52," + dark + ")"); gr.addColorStop(1, "rgba(40,44,52,0)"); g.fillStyle = gr; g.fillRect(a.x - w, 0, 2 * w, CH);
        g.strokeStyle = "rgba(225,230,236,.35)"; g.lineWidth = 1.3; for (var i = 0; i < 26; i++) { var x = a.x - w * .7 + ((i * 53) % (w * 1.4)), y = ((i * 97 + t * (f.kind === 2 ? 40 : 260)) % CH); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (f.kind === 2 ? 26 : -4), y + (f.kind === 2 ? 4 : 18)); g.stroke(); }
      });
      var P = toS(c, 160, 330), O = toS(c, 425, 145);
      g.globalCompositeOperation = "lighter";
      glow(P.x, P.y - 12 * k, (60 + 60 * S.g) * k, .3 + .3 * S.g, "255,206,130");
      if (d === 2) { S.lit.forEach(function (i) { var q = toS(c, SCENES[i][0], SCENES[i][1]); glow(q.x, q.y, 55 * k, .5, "255,206,130"); glow(q.x, q.y, 12 * k, .85, "255,236,180"); }); if (S.lit.length) { g.strokeStyle = "rgba(255,214,140," + (.1 + .04 * S.lit.length) + ")"; g.lineWidth = 10 * k; g.beginPath(); g.arc(O.x, O.y, 88 / c.w * CW, 0, 7); g.stroke(); } }
      g.globalCompositeOperation = "source-over";
    }
  };


  /* ---------- Hunger: the bowl fills and drains; the bounty backs away when chased; shared at the table ---------- */
  var BOWL = [232, 545], STALL = [60, 470], TABLE = [[445, 405], [495, 405], [530, 405], [578, 400], [470, 520], [540, 515]];
  MS.hunger = {
    init: function () { return { fill: 0, fills: 0, drain: .25, bx: STALL[0], by: STALL[1], chase: false, lit: 0 }; },
    cap: function (S, d) {
      if (d === 2) return S.lit ? (S.lit >= TABLE.length ? "The whole table is lit. The same want, turned toward sharing, fed everyone." : "The bowl's light goes to the table. Tap again.") : "Step all the way back: further down the street, a shared table. Tap to carry the bowl's light there.";
      if (d === 1) return S.chase ? "Chasing it, the bounty backs away down the street." : "Step back: the stall, the street, the empty bowl. Drag toward the light on the stall.";
      return S.fill > .05 ? (S.fills > 2 ? "Filled again, and emptying faster each time. The wanting comes back." : "It fills, and drains again.") : "Tap: fill the bowl.";
    },
    step: function (S, dt, d) {
      if (S.fill > 0) S.fill = Math.max(0, S.fill - dt * S.drain);
      var tx = STALL[0], ty = STALL[1];
      if (S.chase && S.ptr) { var dx = STALL[0] - S.ptr.x, dy = STALL[1] - S.ptr.y, dd = Math.hypot(dx, dy) || 1; if (dd < 160) { tx = STALL[0] + 40 + (160 - dd) * 1.3; ty = STALL[1] - 30 - (160 - dd) * .45; } }
      S.bx += (tx - S.bx) * Math.min(1, dt * (RM ? 99 : 2.2)); S.by += (ty - S.by) * Math.min(1, dt * (RM ? 99 : 2.2));
    },
    tap: function (S, d) { if (d === 1) S.chase = false; if (d === 0) { S.fill = 1; S.fills++; S.drain = Math.min(1.4, .25 + S.fills * .18); } if (d === 2) S.lit = S.lit >= TABLE.length ? 0 : S.lit + 1; },
    hold: function (S, d, on) { if (d === 1) S.chase = on; },
    drag: function (S, u, d) { if (d === 1) { S.ptr = u; S.chase = true; } },
    draw: function (g, c, S, d, k, glow) {
      var B = toS(c, BOWL[0], BOWL[1]);
      g.globalCompositeOperation = "lighter";
      if (S.fill > .01) { glow(B.x, B.y - 8 * k, 46 * k, .75 * S.fill, "255,205,120"); glow(B.x, B.y - 8 * k, 14 * k, .9 * S.fill, "255,236,180"); }
      var L = toS(c, S.bx, S.by), dim = 1 - Math.min(.7, Math.hypot(S.bx - STALL[0], S.by - STALL[1]) / 260);
      if (d >= 1) glow(L.x, L.y, 90 * k, .4 * dim, "255,196,110");
      if (d === 2) { for (var i = 0; i < S.lit; i++) { var q = toS(c, TABLE[i][0], TABLE[i][1]); glow(q.x, q.y, 60 * k, .55, "255,200,120"); glow(q.x, q.y, 14 * k, .85, "255,236,180"); }
        if (S.lit) { var T0 = toS(c, TABLE[Math.min(S.lit, TABLE.length) - 1][0], TABLE[Math.min(S.lit, TABLE.length) - 1][1]); g.strokeStyle = "rgba(255,214,140,.5)"; g.lineWidth = 3 * k; g.setLineDash([2 * k, 7 * k]); g.beginPath(); g.moveTo(B.x, B.y - 10 * k); g.quadraticCurveTo((B.x + T0.x) / 2, Math.min(B.y, T0.y) - 80 * k, T0.x, T0.y); g.stroke(); g.setLineDash([]); } }
      g.globalCompositeOperation = "source-over";
    }
  };

  /* ---------- Anger: your kite climbs, the rival climbs a little higher; at the peak your own string snaps ---------- */
  var AN_A = [160, 452], AN_B = [192, 452];
  function kite(g, x, y, s, col, rot) { g.save(); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = col; g.strokeStyle = "rgba(40,32,24,.85)"; g.lineWidth = 1.4 * s; g.beginPath(); g.moveTo(0, -18 * s); g.lineTo(13 * s, 0); g.lineTo(0, 22 * s); g.lineTo(-13 * s, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -18 * s); g.lineTo(0, 22 * s); g.moveTo(-13 * s, 0); g.lineTo(13 * s, 0); g.stroke();
    g.strokeStyle = "rgba(40,32,24,.6)"; g.beginPath(); g.moveTo(0, 22 * s); for (var i = 1; i <= 5; i++) g.lineTo(Math.sin(i * 1.4) * 5 * s, 22 * s + i * 9 * s); g.stroke(); g.restore(); }
  MS.anger = {
    init: function () { return { me: .25, rv: .3, push: false, dy0: 0, snap: 0, fall: 0, calm: 0, many: 0, t: 0 }; },
    cap: function (S, d) {
      if (d === 2) return S.many ? "Kites rise together over the whole hill. The same drive, flying with others instead of against them." : "Step all the way back: the whole hill is looking up. Tap to send more kites up together.";
      if (S.snap > 0) return "At the peak, the strike lands at your own base: your own string snaps.";
      if (S.push) return "You climb, and the rival climbs a little higher. Always a little higher.";
      if (S.calm > 0) return "Letting go, the wind eases. Both kites drift down together.";
      return d === 1 ? "Step back: two people, two strings, one sky. Drag up to climb." : "Drag up: pull your kite higher.";
    },
    step: function (S, dt, d) {
      S.t += dt; S.calm = Math.max(0, S.calm - dt * .25);
      if (S.snap > 0) { S.snap = Math.max(0, S.snap - dt * .35); S.fall = Math.min(1, S.fall + dt * (RM ? 9 : 1.1)); if (S.snap === 0) { S.me = .2; S.fall = 0; } }
      else if (!S.push) { S.me += (.25 - S.me) * Math.min(1, dt * .5); }
      var tgt = S.push ? Math.min(1, S.me + .08) : (S.calm > 0 ? S.me + .03 : .3);
      S.rv += (tgt - S.rv) * Math.min(1, dt * (RM ? 99 : 1.6));
      if (S.push && S.me > .9 && S.snap === 0) { S.snap = 1; S.push = false; }
    },
    hold: function (S, d, on) { S.ly = null; if (d < 2) { if (on && S.snap === 0) { S.push = true; } else if (!on && S.push) { S.push = false; S.calm = 1; } } },
    drag: function (S, u, d) { if (d < 2 && S.push && S.snap === 0) { if (S.y0 == null) S.y0 = u.y; S.me = Math.max(.1, Math.min(.95, S.me + (S.ly != null ? (S.ly - u.y) / 160 : 0))); S.ly = u.y; } },
    tap: function (S, d) { if (d === 2) S.many = S.many >= 6 ? 0 : S.many + 1; else if (RM && S.snap === 0) { S.me = .95; S.push = true; this.step(S, 0, d); S.push = false; } },
    key: function (S, d) { this.tap(S, d); if (d < 2 && !RM) { S.push = true; var self = this; S.me = Math.min(.95, S.me + .2); setTimeout(function () { S.push = false; S.calm = 1; }, 900); } },
    draw: function (g, c, S, d, k, glow) {
      var A = toS(c, AN_A[0], AN_A[1]), Bq = toS(c, AN_B[0], AN_B[1]);
      function pos(v, x0) { return toS(c, x0 + 40 + v * 30, 440 - v * 90); }
      var sway = RM ? 0 : Math.sin(S.t * 1.3) * 4;
      var rp = pos(S.rv, 250); rp.x += sway * k;
      g.strokeStyle = "rgba(40,32,24,.55)"; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(Bq.x, Bq.y); g.quadraticCurveTo((Bq.x + rp.x) / 2, (Bq.y + rp.y) / 2 + 20 * k, rp.x, rp.y + 20 * k); g.stroke();
      kite(g, rp.x, rp.y, 1.6 * k, "rgba(52,76,120,.92)", .1);
      var mp = pos(S.me, 170); mp.x -= sway * k;
      if (S.snap > 0) { var fy = lerp(mp.y, A.y + 30 * k, S.fall * S.fall); kite(g, mp.x - 30 * k * S.fall, fy, 1.6 * k, "rgba(186,58,36,.92)", S.fall * 2.4); g.strokeStyle = "rgba(255,214,140," + (.8 * S.snap) + ")"; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(A.x - 10 * k, A.y + 8 * k); g.lineTo(A.x + 10 * k, A.y - 6 * k); g.moveTo(A.x + 6 * k, A.y + 10 * k); g.lineTo(A.x - 6 * k, A.y - 10 * k); g.stroke(); }
      else { g.strokeStyle = "rgba(40,32,24,.6)"; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(A.x, A.y); g.quadraticCurveTo((A.x + mp.x) / 2, (A.y + mp.y) / 2 + 20 * k, mp.x, mp.y + 20 * k); g.stroke(); kite(g, mp.x, mp.y, 1.6 * k, "rgba(186,58,36,.92)", -.08); }
      if (d === 2 && S.many) { var spots = [[330, 330], [380, 300], [430, 335], [480, 310], [300, 300], [520, 345]], cols = ["rgba(214,160,60,.92)", "rgba(120,150,110,.92)", "rgba(186,58,36,.9)", "rgba(52,76,120,.9)", "rgba(230,214,190,.95)", "rgba(150,90,120,.9)"];
        for (var i = 0; i < S.many; i++) { var p = toS(c, spots[i][0], spots[i][1] + Math.sin(S.t + i) * 4), base = toS(c, 300 + i * 35, 600); g.strokeStyle = "rgba(255,214,140,.55)"; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(base.x, base.y); g.lineTo(p.x, p.y + 20 * k); g.stroke(); kite(g, p.x, p.y, 1.3 * k, cols[i], Math.sin(S.t * .8 + i) * .1); } }
    }
  };

  /* ---------- Humanity: disturb the water and it settles back; the room you have reaches others ---------- */
  var WATER = 565, HUM_LIGHTS = [[372, 462], [500, 402], [440, 380], [300, 385], [545, 395], [470, 488]];
  MS.humanity = {
    init: function () { return { amp: 0, ph: 0, rings: [], lit: 0, back: 0 }; },
    cap: function (S, d) {
      if (d === 2) return S.lit ? (S.lit >= HUM_LIGHTS.length ? "Steadiness, spent on others, lights the whole bank." : "Your calm reaches someone else. Tap again.") : "Step all the way back: neighbours on the bank, someone offering a hand. Tap to spend your steadiness on them.";
      if (S.amp > .15) return "Disturbed. Watch it settle.";
      return S.back > 0 ? "Level again. Humanity isn't never wobbling; it's the coming back." : (d === 1 ? "Step back: the figure, the stones, the reflection. Tap the water." : "Tap the water: disturb the reflection.");
    },
    step: function (S, dt) { S.ph += dt * 4; var was = S.amp; S.amp = Math.max(0, S.amp - dt * (RM ? 99 : .45)); if (was > .05 && S.amp <= .05) S.back = 1; S.back = Math.max(0, S.back - dt * .15); S.rings.forEach(function (r) { r.r += dt * (RM ? 999 : 60); }); S.rings = S.rings.filter(function (r) { return r.r < 220; }); },
    tap: function (S, d, u) { if (d === 2) { S.lit = S.lit >= HUM_LIGHTS.length ? 0 : S.lit + 1; return; } S.amp = 1; S.back = 0; if (u && S.rings.length < 6) S.rings.push({ x: u.x, y: Math.max(WATER + 10, u.y), r: 0 }); },
    draw: function (g, c, S, d, k, glow, t, img) {
      if (S.amp > .01 && img) {
        var s = img.naturalWidth / 600, top = toS(c, 0, WATER).y; if (top < CH) {
          var y0 = Math.max(0, top);
          for (var y = y0; y < CH; y += 3) { var u = toU(c, 0, y), off = Math.sin(u.y * .28 + S.ph) * 6 * S.amp * ((y - top) / (CH - top + 1) + .3);
            g.drawImage(img, c.x * s, (u.y - SC.humanity.y0) * s, c.w * s, 3 / CH * c.h * s, off * k, y, CW, 3); }
        }
      }
      S.rings.forEach(function (r) { var p = toS(c, r.x, r.y), rr = r.r / c.w * CW, al = Math.max(0, 1 - r.r / 220); g.strokeStyle = "rgba(250,236,210," + (.6 * al) + ")"; g.lineWidth = 2 * k; g.beginPath(); g.ellipse(p.x, p.y, rr, rr * .3, 0, 0, 7); g.stroke(); });
      if (d === 2 && S.lit) { g.globalCompositeOperation = "lighter"; for (var i = 0; i < S.lit; i++) { var q = toS(c, HUM_LIGHTS[i][0], HUM_LIGHTS[i][1]), m = toS(c, HUM_LIGHTS[i][0], 2 * WATER - HUM_LIGHTS[i][1] + 40); glow(q.x, q.y, 55 * k, .5, "255,200,120"); glow(q.x, q.y, 12 * k, .85, "255,236,180"); if (m.y < CH) glow(m.x, m.y, 40 * k, .25, "255,200,120"); } g.globalCompositeOperation = "source-over"; }
    }
  };

  /* ---------- shared mount ---------- */
  function load(id) { if (!IMG[id]) { IMG[id] = new Image(); IMG[id].src = "img/e-" + id + ".webp"; } return IMG[id]; }
  function htmlFor(id) {
    var w = H.world(id), M = MS[id], S = ST[id] || (ST[id] = { z: 0, s: M.init() });
    return fig("emblem", id, '<div class="pe-box pe-paint pe-' + id + '" role="img" aria-label="' + e(H.txt(w.name)) + ": " + e(SC[id].alt) + '"><canvas width="' + CW + '" height="' + CH + '" tabindex="0" aria-label="Touch the painting"></canvas><span class="pe-k" lang="ja" aria-hidden="true">' + e(w.kanji) + "</span></div>",
      "<strong>" + plain(w.glance.line) + "</strong> " + e(M.cap(S.s, 0)), "Each depth steps the camera back. Painting made with Canva from a prompt written for this app; the movement is this app's. " + TAG.i);
  }
  function mountFor(f, id) {
    var w = H.world(id), M = MS[id], A = ST[id] || (ST[id] = { z: 0, s: M.init() }), S = A.s, img = load(id), Cf = SC[id];
    var cap = f.querySelector(".vz-cap"), cv = f.querySelector("canvas"), g = cv.getContext("2d"), glow = glowFn(g);
    var seg = document.querySelector('.ui-seg button[aria-pressed="true"]'), r = seg ? seg.getAttribute("data-r") || "" : "";
    var depth = /deeper$/.test(r) ? 2 : /understand$/.test(r) ? 1 : 0; if (RM) A.z = depth;
    cv.style.touchAction = (id === "realization" || id === "humanity" || (id === "hunger" && depth !== 1) || (id === "anger" && depth === 2)) ? "pan-y" : "none";
    var last = "", T0 = 0;
    function say() { var tx = M.cap(S, depth); if (tx !== last) { last = tx; cap.innerHTML = "<strong>" + plain(w.glance.line) + "</strong> " + e(tx); } }
    function render(t) {
      if (!img.complete || !img.naturalWidth) { g.fillStyle = Cf.bg; g.fillRect(0, 0, CW, CH); return; }
      var c = cam(id, A.z), s = img.naturalWidth / 600;
      g.fillStyle = Cf.bg; g.fillRect(0, 0, CW, CH);
      var sx = c.x * s, sy = (c.y - Cf.y0) * s, sw = c.w * s, sh = c.h * s, dx = 0, dy = 0, dw = CW, dh = CH;
      if (sx < 0) { dx = -sx / sw * CW; dw -= dx; sw += sx; sx = 0; }
      if (sx + sw > img.naturalWidth) { var over = sx + sw - img.naturalWidth; dw -= over / (c.w * s) * CW; sw -= over; }
      if (sy < 0) { dy = -sy / sh * CH; dh -= dy; sh += sy; sy = 0; }
      if (sy + sh > img.naturalHeight) { var ov = sy + sh - img.naturalHeight; dh -= ov / (c.h * s) * CH; sh -= ov; }
      g.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
      g.save(); M.draw(g, c, S, depth, CW / c.w / 2.4, glow, t || 0, img); g.restore();
    }
    function step(dt) { if (RM) A.z = depth; else { var dd = depth - A.z; A.z += (dd > 0 ? 1 : -1) * Math.min(Math.abs(dd), dt * .9); } M.step(S, dt, depth); say(); }
    function frame() { if (RM) { step(0); render(0); } }
    var lt = 0; H.addTick(function (t) { var dt = lt ? Math.min(.05, (t - lt) / 1000) : 0; lt = t; T0 = t / 1000; step(dt); render(T0); });
    img.addEventListener("load", frame); frame(); say();
    function pt(ev) { var rc = cv.getBoundingClientRect(); return { x: (ev.clientX - rc.left) / rc.width * CW, y: (ev.clientY - rc.top) / rc.height * CH }; }
    var down = null, held = false, ht = 0, lastMove = 0;
    cv.addEventListener("pointerdown", function (ev) { down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; held = false; try { cv.setPointerCapture(ev.pointerId); } catch (x) {}
      clearTimeout(ht); ht = setTimeout(function () { if (down) { held = true; if (M.hold) M.hold(S, depth, true); frame(); } }, 280);
      if (M.drag) M.drag(S, toU(cam(id, A.z), pt(ev).x, pt(ev).y), depth); frame(); });
    cv.addEventListener("pointermove", function (ev) { var p = pt(ev), u = toU(cam(id, A.z), p.x, p.y), now = performance.now();
      if (M.move) M.move(S, u, lastMove ? (now - lastMove) / 1000 : 0); lastMove = now;
      if (down && M.drag) M.drag(S, u, depth);
      if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 12 && !held) { clearTimeout(ht); if (M.hold && id !== "animality") { held = true; M.hold(S, depth, true); } } });
    function up(ev, cancel) { clearTimeout(ht); if (!down) return; var p = pt(ev), wasHeld = held; down = null; held = false;
      if (wasHeld) { if (M.hold) M.hold(S, depth, false); } else if (!cancel && M.tap) M.tap(S, depth, toU(cam(id, A.z), p.x, p.y)); frame(); }
    cv.addEventListener("pointerup", function (ev) { up(ev, false); });
    cv.addEventListener("pointercancel", function (ev) { up(ev, true); });
    cv.addEventListener("pointerleave", function () { if (M.leave) M.leave(S); lastMove = 0; });
    cv.addEventListener("keydown", function (ev) { if (ev.key !== " " && ev.key !== "Enter") return; ev.preventDefault();
      if (M.key) M.key(S, depth); else if (M.hold && depth < 2 && id !== "realization") { M.hold(S, depth, true); setTimeout(function () { M.hold(S, depth, false); frame(); }, 1600); } else if (M.tap) M.tap(S, depth, null); frame(); });
    window.__pe = window.__pe || {}; window.__pe[id] = A;
  }
  R.emblem = {
    html: function (id) { return MS[id] ? htmlFor(id) : old.html(id); },
    mount: function (f, id) { return MS[id] ? mountFor(f, id) : old.mount(f, id); }
  };
  var oldAfter = R.__after;
  R.__after = function (pg, heading, depth) { if (pg.kind === "world" && (MS[pg.id] || pg.id === "learning" || pg.id === "hunger" || pg.id === "anger" || pg.id === "humanity") && (heading === "How it lives in you" || /^Buddhahood within|^The nine worlds within/.test(heading))) return ""; return oldAfter(pg, heading, depth); };
})();


/* PsyDev, part 9: "Bring it to your chanting" as a guided path (Interaction Studio: scroll-snap storyboard +
   step-through). Three panes: Hold (the question) · Cross (confirm, contradict, continue) · Determine (a sentence
   with blanks you fill one by one). Navigation: named steps on a thin path, swipe, Next buttons, arrow keys.
   Picks live in memory for this visit only; nothing is saved until the chant runner saves its own entry. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, plain = H.plain, RM = H.RM();
  var MEM = {};
  function cl(s) { return String(s || "").replace(/[.\s]+$/, ""); }
  function strip(r, v) { var pre = r.pre || ""; v = cl(v); if (pre && v.toLowerCase().indexOf(pre.toLowerCase()) === 0) v = v.slice(pre.length).trim(); return v; }
  function sentence(F, P) { var out = []; F.rows.forEach(function (r) { var v = P[r.k]; if (!v) return; var s = strip(r, v); out.push((r.pre ? r.pre + " " : "") + s + (r.post || "") + "."); }); return out.join(" "); }
  function isB() { try { return App.getState().settings.term === "b"; } catch (x) { return true; } }
  var PH = { choose: "…", when: "When ___, I will ___", reach: "…", cost: "…" };
  function lineHTML(r, P, active) {
    var v = P[r.k], filled = !!v, body = filled ? e(strip(r, v)) : e(PH[r.k] || "…");
    var pre = r.pre && (filled || r.k !== "when") ? e(r.pre) + " " : "";
    return '<button type="button" class="cf-slot' + (filled ? " on" : "") + (active ? " act" : "") + '" data-k="' + e(r.k) + '" aria-pressed="' + active + '">' + pre + '<span class="cf-fill">' + body + "</span>" + (filled && r.post ? e(r.post) : "") + ".</button>";
  }
  function pickerHTML(r, P) {
    var v = P[r.k] || "";
    return '<div class="cf-pk" data-k="' + e(r.k) + '"><div class="cf-pk-l">' + e(r.lab) + "</div>" +
      r.opts.map(function (o) { return '<button type="button" class="cf-opt" data-v="' + e(o) + '" aria-pressed="' + (v === o) + '"><span class="cf-dot" aria-hidden="true"></span><span>' + e(o) + "</span></button>"; }).join("") +
      '<label class="cf-own"><span>Or in your own words</span><input type="text" value="' + e(v && r.opts.indexOf(v) < 0 ? v : "") + '" placeholder="Write your own"></label></div>';
  }
  R.fuel = {
    html: function (id) {
      var dp = String(id).split("@"); id = dp[0];
      var w = H.world(id) || H.stage(id), F = w && w.chant && w.chant.fuel; if (!F) return "";
      var M = MEM[id] || (MEM[id] = { P: {}, pane: 0, slot: F.rows[0].k }), b = isB(), P = M.P; if (dp.length > 1 && M.dp !== dp[1]) { M.dp = dp[1]; M.pane = +dp[1] || 0; }
      var steps = [["Hold", "the question"], ["Cross", "the bridge"], [b ? "Determine" : "Intend", b ? "your determination" : "your intention"]];
      var h = '<div class="cf" data-vz="fuel" data-arg="' + e(id) + '" id="pg-fuel">';
      h += '<div class="cf-nav" role="tablist" aria-label="Steps">' + steps.map(function (s, i) { return '<button type="button" role="tab" class="cf-step" data-i="' + i + '" aria-selected="' + (M.pane === i) + '"><span class="cf-num">' + (i + 1) + '</span><span class="cf-st"><b>' + s[0] + '</b><span class="cf-sub"> ' + s[1] + "</span></span></button>"; }).join('<span class="cf-path" aria-hidden="true"></span>') + "</div>";
      h += '<div class="cf-strip" tabindex="0" aria-label="Bring it to your chanting, three steps">';
      // 1 · Hold
      h += '<section class="cf-pane" data-i="0" aria-label="Hold the question"><p class="cf-kick">A question to hold</p><p class="cf-q">' + plain(w.chant.hold) + '</p><p class="cf-hint">' + (b ? "Chant with it in mind. You don't need an answer yet." : "Sit with it in mind. You don't need an answer yet.") + '</p><button type="button" class="cf-next" data-go="1">Cross the bridge <span aria-hidden="true">→</span></button></section>';
      // 2 · Cross
      h += '<section class="cf-pane" data-i="1" aria-label="Cross the bridge"><p class="cf-kick">Say each one to yourself, in order</p><ol class="cf-bridge">' + F.bridge.map(function (x, i) { return '<li><button type="button" class="cf-stone" data-s="' + i + '" aria-pressed="' + !!(M.said && M.said[i]) + '"><span class="cf-sn">' + e(x[0]) + '</span><span class="cf-ss">' + e(H.txt(x[1])) + "</span></button></li>"; }).join("") + '</ol><button type="button" class="cf-next" data-go="2">' + (b ? "Build a determination" : "Build an intention") + ' <span aria-hidden="true">→</span></button></section>';
      // 3 · Determine
      var v = sentence(F, P);
      h += '<section class="cf-pane" data-i="2" aria-label="' + (b ? "Build a determination" : "Build an intention") + '"><p class="cf-kick">Tap a line to fill it</p><div class="cf-sent">' + F.rows.map(function (r) { return lineHTML(r, P, M.slot === r.k); }).join(" ") + "</div>";
      h += '<div class="cf-pick">' + pickerHTML(F.rows.filter(function (r) { return r.k === M.slot; })[0] || F.rows[0], P) + "</div>";
      h += '<div class="cf-go"><button class="ui-primary pf-go" data-act="chantWith" data-q="' + e(v) + '"' + (v ? "" : " disabled") + ">" + (b ? "Chant with this determination" : "Sit with this intention") + '</button><button type="button" class="cf-clear"' + (v ? "" : " hidden") + ">Start over</button></div></section>";
      h += "</div></div>";
      return h;
    },
    mount: function (el, id) {
      var w = H.world(id) || H.stage(id), F = w.chant.fuel, M = MEM[id], P = M.P, b = isB();
      var strip = el.querySelector(".cf-strip"), panes = el.querySelectorAll(".cf-pane"), tabs = el.querySelectorAll(".cf-step");
      function go(i, smooth) { i = Math.max(0, Math.min(2, i)); M.pane = i; var p = panes[i]; strip.scrollTo({ left: p.offsetLeft - strip.offsetLeft, behavior: smooth && !RM ? "smooth" : "auto" }); mark(i); }
      function mark(i) { tabs.forEach(function (t) { t.setAttribute("aria-selected", String(+t.getAttribute("data-i") === i)); }); el.setAttribute("data-pane", i); }
      tabs.forEach(function (t) { t.addEventListener("click", function () { go(+t.getAttribute("data-i"), true); }); });
      el.querySelectorAll(".cf-next").forEach(function (n) { n.addEventListener("click", function () { go(+n.getAttribute("data-go"), true); }); });
      var st = 0; strip.addEventListener("scroll", function () { clearTimeout(st); st = setTimeout(function () { var i = Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth)); if (i !== M.pane) { M.pane = i; mark(i); } }, 60); }, { passive: true });
      strip.addEventListener("keydown", function (ev) { if (ev.target !== strip) return; if (ev.key === "ArrowRight") { ev.preventDefault(); go(M.pane + 1, true); } else if (ev.key === "ArrowLeft") { ev.preventDefault(); go(M.pane - 1, true); } });
      requestAnimationFrame(function () { go(M.pane, false); });
      // the bridge
      M.said = M.said || {};
      el.querySelectorAll(".cf-stone").forEach(function (s) { s.addEventListener("click", function () { var i = +s.getAttribute("data-s"); M.said[i] = !M.said[i]; s.setAttribute("aria-pressed", String(!!M.said[i])); }); });
      // the sentence
      var sent = el.querySelector(".cf-sent"), pick = el.querySelector(".cf-pick"), goBtn = el.querySelector(".pf-go"), clr = el.querySelector(".cf-clear");
      function row(k) { return F.rows.filter(function (r) { return r.k === k; })[0]; }
      function redraw(focusPick) {
        sent.innerHTML = F.rows.map(function (r) { return lineHTML(r, P, M.slot === r.k); }).join(" ");
        pick.innerHTML = pickerHTML(row(M.slot) || F.rows[0], P);
        var v = sentence(F, P); goBtn.setAttribute("data-q", v); goBtn.disabled = !v; clr.hidden = !v;
        bind(); if (focusPick) { var f = pick.querySelector(".cf-opt"); if (f) try { f.focus({ preventScroll: true }); } catch (x) {} }
      }
      function nextSlot(k) { var i = F.rows.findIndex(function (r) { return r.k === k; }); for (var j = 1; j <= F.rows.length; j++) { var r = F.rows[(i + j) % F.rows.length]; if (!P[r.k]) return r.k; } return k; }
      function bind() {
        sent.querySelectorAll(".cf-slot").forEach(function (s) { s.addEventListener("click", function () { M.slot = s.getAttribute("data-k"); redraw(true); }); });
        var k = M.slot;
        pick.querySelectorAll(".cf-opt").forEach(function (o) { o.addEventListener("click", function () { var v = o.getAttribute("data-v"); if (P[k] === v) P[k] = ""; else { P[k] = v; M.slot = nextSlot(k); } redraw(false); }); });
        var inp = pick.querySelector("input"); if (inp) { inp.addEventListener("input", function () { P[k] = inp.value.trim(); var v = sentence(F, P); goBtn.setAttribute("data-q", v); goBtn.disabled = !v; clr.hidden = !v; var s = sent.querySelector('.cf-slot[data-k="' + k + '"]'); if (s) { var tmp = document.createElement("div"); tmp.innerHTML = lineHTML(row(k), P, true); s.replaceWith(tmp.firstChild); bindSlots(); } }); inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); if (P[k]) { M.slot = nextSlot(k); redraw(false); } } }); }
      }
      function bindSlots() { sent.querySelectorAll(".cf-slot").forEach(function (s) { s.onclick = function () { M.slot = s.getAttribute("data-k"); redraw(true); }; }); }
      clr.addEventListener("click", function () { Object.keys(P).forEach(function (k) { P[k] = ""; }); M.slot = F.rows[0].k; redraw(false); });
      bind();
    }
  };
})();

/* PsyDev, part 10: stage pages v2. Each stage gets its own interaction over its own painting (Diplomat first:
   step apart and the cords pull you back), a step-through for "Why it holds", and the Ten Worlds ring + ladder
   ("How the Ten Worlds feel from here"). Memory only; nothing saved. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, fig = H.fig, TAG = H.TAG, plain = H.plain, RM = H.RM();
  var CW = 1200, CH = 800;
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function glowFn(g) { return function (x, y, r, a, col) { if (r <= 0 || a <= 0) return; var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(" + col + "," + Math.min(1, a) + ")"); gr.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; }

  /* ---------- stage scenes ---------- */
  var SS = {
    diplomat: { img: "img/s3-diplomat.webp", fr: [[345, 160, 255, 170], [120, 40, 480, 320], [0, 0, 600, 400]], bg: "#d8c49c",
      alt: "Under a gold tree painted with red and blue scrolls, a family sits close, a tiger at the roots. Bright threads run from them to a young man stepping onto a wooden bridge toward blue-green mountains. He is yours to move." }
  };
  var MS = {};
  /* The man stays painted where he is. Pulling him away leans him back toward the circle (a soft local warp), and live
     threads draw over the painted ones: taut and red while you pull, slack and gold once you have stayed. */
  var DM = { chest: [441, 222], feet: 326, top: 166, box: [404, 158, 122, 172], hit: [466, 250],
    anch: [[226, 96], [252, 90], [282, 99], [304, 214], [312, 238], [302, 262], [288, 286]],
    far: [[574, 118], [600, 205], [392, 150]] };
  var DIMG = new Image(), PATCH = null;
  function dimg() { if (!DIMG.src) DIMG.src = SS.diplomat.img; return DIMG; }
  function patch() {
    if (PATCH || !DIMG.complete || !DIMG.naturalWidth) return PATCH;
    var sc = DIMG.naturalWidth / 600, B = DM.box, w = Math.round(B[2] * sc), h = Math.round(B[3] * sc), cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    var g = cv.getContext("2d"); g.drawImage(DIMG, B[0] * sc, B[1] * sc, w, h, 0, 0, w, h);
    g.globalCompositeOperation = "destination-in";
    var fx = 16 * sc, gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, "rgba(0,0,0,0)"); gx.addColorStop(fx / w, "#000"); gx.addColorStop(1 - fx / w, "#000"); gx.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gx; g.fillRect(0, 0, w, h);
    var gy = g.createLinearGradient(0, 0, 0, h); gy.addColorStop(0, "rgba(0,0,0,0)"); gy.addColorStop(12 * sc / h, "#000"); gy.addColorStop(1, "#000"); g.fillStyle = gy; g.fillRect(0, 0, w, h);
    PATCH = { cv: cv, sc: sc }; return PATCH;
  }
  MS.diplomat = {
    init: function () { dimg(); return { pull: 0, lean: 0, lv: 0, drag: false, sx: 0, slack: 0, still: 0, yank: 0, spd: 0, lx: 0, lt: 0, links: 0, wave: 0, t: 0 }; },
    cap: function (S, d) {
      if (d === 2) return S.links ? (S.links >= 2 ? "Belonging can widen: the circle under the tree is one place he belongs, and the threads reach further than he thought." : "A thread reaches up the bridge, toward people he hasn't met yet. Tap again.") : "Step all the way back: the circle is one place to belong, and the bridge goes on. Tap the painting.";
      if (S.yank > .2) return "Pull hard, and the circle pulls back harder.";
      if (S.drag && S.slack < 1) return S.still > .4 ? "Stay a while…" : "Stepping apart, you feel the threads pull.";
      if (S.slack >= 1) return "The threads loosened, and nothing broke. You can disagree and still belong.";
      return d === 1 ? "Step back: every one of them holds a thread to him. Drag him further away." : "Drag the one on the bridge further away.";
    },
    step: function (S, dt, d) {
      S.t += dt; S.yank = Math.max(0, S.yank - dt * .8); S.spd *= Math.pow(.02, dt);
      if (S.drag) { if (S.pull > .3 && S.spd < 60) S.still += dt; else S.still = Math.max(0, S.still - dt * 2); if (S.still > 1.8) S.slack = Math.min(1, S.slack + dt * 1.5); }
      var target = S.slack >= 1 ? 0 : (S.drag ? S.pull * (1 + S.yank * .6) : 0);
      if (RM) { S.lean = target; S.lv = 0; }
      else { var k = S.yank > 0 ? 70 : 34; S.lv += ((target - S.lean) * k - S.lv * 7) * dt; S.lean += S.lv * dt; }
      S.wave = Math.min(S.links, S.wave + dt * 1.2); if (RM) S.wave = S.links;
    },
    down: function (S, u, d) { if (d === 2) return false; if (Math.abs(u.x - DM.hit[0]) < 52 && u.y > DM.top - 8 && u.y < DM.feet + 6) { S.drag = true; S.still = 0; S.sx = u.x; S.lx = u.x; S.lt = performance.now(); if (S.slack >= 1) S.slack = 0; return true; } return false; },
    move: function (S, u) { if (!S.drag) return; var now = performance.now(), dt = Math.max(.001, (now - S.lt) / 1000), v = Math.abs(u.x - S.lx) / dt; S.spd = Math.max(S.spd * .6, v); if (v > 560 && S.slack < 1) S.yank = 1; S.lx = u.x; S.lt = now; S.pull = Math.max(0, Math.min(1, (u.x - S.sx) / 70)); },
    up: function (S, d) { if (!S.drag) return; S.drag = false; if (S.yank > 0) S.slack = 0; if (S.slack < 1) S.pull = 0; },
    tap: function (S, d) { if (d === 2) { S.links = S.links >= 2 ? 0 : S.links + 1; return; } if (S.slack >= 1) S.slack = 0; },
    key: function (S, d) { if (d === 2) return this.tap(S, d); S.slack = S.slack >= 1 ? 0 : 1; S.pull = 0; },
    draw: function (g, c, S, d, k, glow, toS) {
      var L = S.slack >= 1 ? 0 : S.lean, taut = Math.max(0, Math.min(1.3, L)), Lu = 7 * L, P = patch(), B = DM.box;
      if (P && Math.abs(Lu) > .05) {
        var N = 34, sh = B[3] / N, ux = CW / c.w, uy = CH / c.h;
        for (var i = 0; i < N; i++) { var y = B[1] + i * sh, f = Math.max(0, Math.min(1, (y + sh / 2 - DM.top) / (DM.feet - DM.top))), dx = -Lu * Math.pow(1 - f, 1.3), p = toS(B[0] + dx, y);
          g.drawImage(P.cv, 0, i * sh * P.sc, B[2] * P.sc, sh * P.sc + 1, p.x, p.y, B[2] * ux, sh * uy + 1); }
      }
      var f0 = (DM.chest[1] - DM.top) / (DM.feet - DM.top), cx = DM.chest[0] - Lu * Math.pow(1 - f0, 1.3), act = S.drag || S.slack > 0 || L > .02;
      var base = act ? .85 : .28 + .12 * Math.sin(S.t * 1.6);
      DM.anch.forEach(function (a, i) {
        var A = toS(a[0], a[1]), C2 = toS(cx, DM.chest[1] + (i - 3) * 1.6), sag = ((1 - Math.min(1, taut)) * 10 + S.slack * 34) * k * 2.4;
        var mx = (A.x + C2.x) / 2, my = (A.y + C2.y) / 2 + sag;
        if (taut > .4 && i % 2) { g.globalCompositeOperation = "lighter"; glow(mx, my, 26 * k, .22 * taut, "255,110,80"); g.globalCompositeOperation = "source-over"; }
        var col = S.slack > .5 ? "214,170,70" : (taut > .15 ? "196,52,34" : "222,184,92");
        g.strokeStyle = "rgba(" + col + "," + base + ")"; g.lineWidth = (1.1 + 1.5 * Math.min(1, taut) + S.yank * 1.2) * k; g.beginPath(); g.moveTo(A.x, A.y); g.quadraticCurveTo(mx, my, C2.x, C2.y); g.stroke();
      });
      if (d === 2 && S.wave > 0) {
        var from = toS(DM.chest[0] + 20, DM.chest[1] + 30);
        for (var j = 0; j < DM.far.length; j++) { var on = Math.max(0, Math.min(1, S.wave - j)); if (on <= 0) break; var b = toS(DM.far[j][0], DM.far[j][1]);
          var ex = from.x + (b.x - from.x) * on, ey = from.y + (b.y - from.y) * on, qx = (from.x + ex) / 2, qy = Math.min(from.y, ey) - 30 * k;
          g.strokeStyle = "rgba(228,190,90,.9)"; g.lineWidth = 2.2 * k; g.beginPath(); g.moveTo(from.x, from.y); g.quadraticCurveTo(qx, qy, ex, ey); g.stroke();
          g.globalCompositeOperation = "lighter"; glow(ex, ey, 22 * k, .5 * on, "255,214,120"); g.globalCompositeOperation = "source-over"; }
      }
    }
  };
  var STS = {}, IMG = {};
  V.stg = { SS: SS, MS: MS, ease: ease, lerp: lerp };
  function cam(id, z) { var F = SS[id].fr, i = z < 1 ? 0 : 1, t = ease(Math.max(0, Math.min(1, z - i))), a = F[i], b = F[i + 1]; return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), w: lerp(a[2], b[2], t), h: lerp(a[3], b[3], t) }; }
  R.stagescene = {
    html: function (id) {
      var s = H.stage(id), M = MS[id], A = STS[id] || (STS[id] = { z: 0, s: M.init() });
      return fig("stagescene", id, '<div class="pe-box pe-paint pe-stage' + (SS[id].ch ? ' pe-54' : '') + '" role="img" aria-label="The ' + e(s.name) + ": " + e(SS[id].alt) + '"><canvas width="' + CW + '" height="' + (SS[id].ch || CH) + '" tabindex="0" aria-label="Touch the painting"></canvas></div>',
        "<strong>" + e(s.name) + ".</strong> " + e(M.cap(A.s, 0)), "Each depth steps the camera back. Painting made with Gemini from a prompt written for this app; the movement is this app's. " + TAG.i);
    },
    mount: function (f, id) {
      var s = H.stage(id), M = MS[id], A = STS[id], S = A.s, C = SS[id];
      if (!IMG[id]) { IMG[id] = new Image(); IMG[id].src = C.img; } var img = IMG[id];
      var cap = f.querySelector(".vz-cap"), cv = f.querySelector("canvas"), g = cv.getContext("2d"), glow = glowFn(g), CHs = C.ch || CH;
      var seg = document.querySelector('.ui-seg button[aria-pressed="true"]'), r = seg ? seg.getAttribute("data-r") || "" : "";
      var depth = /deeper$/.test(r) ? 2 : /understand$/.test(r) ? 1 : 0; if (RM) A.z = depth;
      cv.style.touchAction = (depth === 2 || C.tap) ? "pan-y" : "none";
      var last = "";
      function say() { var t = M.cap(S, depth); if (t !== last) { last = t; cap.innerHTML = "<strong>" + e(s.name) + ".</strong> " + e(t); } }
      function render() {
        g.fillStyle = C.bg; g.fillRect(0, 0, CW, CHs); if (!img.complete || !img.naturalWidth) return;
        var c = cam(id, A.z), sc = img.naturalWidth / 600; g.drawImage(img, c.x * sc, c.y * sc, c.w * sc, c.h * sc, 0, 0, CW, CHs);
        var toS = function (x, y) { return { x: (x - c.x) / c.w * CW, y: (y - c.y) / c.h * CHs }; };
        g.save(); M.draw(g, c, S, depth, CW / c.w / 2.4, glow, toS, CHs); g.restore();
      }
      function step(dt) { if (RM) A.z = depth; else { var dd = depth - A.z; A.z += (dd > 0 ? 1 : -1) * Math.min(Math.abs(dd), dt * .9); } M.step(S, dt, depth); say(); }
      function frame() { if (RM) { step(0); render(); } }
      var lt = 0; H.addTick(function (t) { var dt = lt ? Math.min(.05, (t - lt) / 1000) : 0; lt = t; step(dt); render(); });
      img.addEventListener("load", frame); frame(); say();
      function U(ev) { var rc = cv.getBoundingClientRect(), c = cam(id, A.z); return { x: c.x + (ev.clientX - rc.left) / rc.width * c.w, y: c.y + (ev.clientY - rc.top) / rc.height * c.h }; }
      var down = null, grabbed = false;
      cv.addEventListener("pointerdown", function (ev) { down = { x: ev.clientX, y: ev.clientY }; S.pu = U(ev); grabbed = M.down ? M.down(S, S.pu, depth) : false; if (grabbed) { try { cv.setPointerCapture(ev.pointerId); } catch (x) {} } frame(); });
      cv.addEventListener("pointermove", function (ev) { if (grabbed && M.move) { M.move(S, U(ev)); frame(); } });
      function up(ev, cancel) { if (!down) return; var moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 10; down = null; if (grabbed) { grabbed = false; M.up(S, depth); } if (!moved && !cancel && M.tap) M.tap(S, depth); frame(); }
      cv.addEventListener("pointerup", function (ev) { up(ev, false); }); cv.addEventListener("pointercancel", function (ev) { up(ev, true); });
      cv.addEventListener("keydown", function (ev) { if (ev.key !== " " && ev.key !== "Enter") return; ev.preventDefault(); if (M.key) M.key(S, depth); frame(); });
      window.__ss = window.__ss || {}; window.__ss[id] = A;
    }
  };
  var prevHero = R.__hero;
  R.__hero = function (kind, id) { if (kind === "stage" && SS[id]) return V.html("stagescene", id); return prevHero(kind, id); };
  var prevAfter = R.__after;
  R.__after = function (pg, heading, depth) { if (pg.kind === "stage") { var s = H.stage(pg.id); if (s && s.v2) return ""; } return prevAfter(pg, heading, depth); };

  /* ---------- step-through: one link at a time ---------- */
  R.walk = {
    html: function (key) {
      var p = String(key).split("|"), s = H.stage(p[0]), b = s && s.understand[+p[1]] && s.understand[+p[1]].body[+p[2]]; if (!b || !b.x) return "";
      return '<div class="sw" data-vz="walk" data-arg="' + e(key) + '"><ol class="sw-list">' + b.x.map(function (it, i) { return '<li class="sw-it" data-i="' + i + '"' + (i ? " hidden" : "") + '><span class="sw-n" aria-hidden="true">' + (i + 1) + '</span><span class="sw-t"><b>' + plain(it[0]) + "</b> " + plain(it[1]) + "</span></li>"; }).join("") +
        '</ol><div class="sw-ctl"><button type="button" class="sw-next">Next <span aria-hidden="true">→</span></button><span class="sw-c" aria-live="polite">1 of ' + b.x.length + '</span><button type="button" class="sw-all">Show all</button></div></div>';
    },
    mount: function (el) {
      var items = el.querySelectorAll(".sw-it"), n = items.length, i = 0, nx = el.querySelector(".sw-next"), all = el.querySelector(".sw-all"), cnt = el.querySelector(".sw-c");
      function show(k) { i = k; items.forEach(function (it, j) { it.hidden = j > i; it.classList.toggle("now", j === i); }); cnt.textContent = (i + 1) + " of " + n; nx.innerHTML = i >= n - 1 ? "Start again" : 'Next <span aria-hidden="true">→</span>'; all.hidden = i >= n - 1; }
      nx.addEventListener("click", function () { show(i >= n - 1 ? 0 : i + 1); }); all.addEventListener("click", function () { show(n - 1); }); show(0);
    }
  };

  /* ---------- How the Ten Worlds feel from here: ring + ladder ---------- */
  var ORDER = ["early", "diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"];
  var WR = {};
  function ctx() { return V.ctx ? V.ctx() : null; }
  R.wring = {
    html: function (sid) {
      var C = ctx(), W = C && C.C && C.C.wfh; if (!W) return "";
      var worlds = C.C.worlds, s = H.stage(sid), mem = WR[sid] || (WR[sid] = { w: null, ladder: false });
      var h = '<div class="wr" data-vz="wring" data-arg="' + e(sid) + '"><div class="wr-ring"><svg class="wr-lines" viewBox="0 0 100 100" aria-hidden="true"></svg>';
      h += '<div class="wr-c">' + (s && sid !== "early" ? '<img src="img/st-' + e(sid) + '.webp" alt="">' : "") + "<span>" + e(s ? s.name : "The early self") + "</span></div>";
      worlds.forEach(function (w, i) { var a = -Math.PI / 2 + i * Math.PI * 2 / 10, x = 50 + 40 * Math.cos(a), y = 50 + 40 * Math.sin(a);
        h += '<button type="button" class="wr-chip" data-w="' + e(w.id) + '" data-x="' + x.toFixed(2) + '" data-y="' + y.toFixed(2) + '" style="left:' + x.toFixed(2) + "%;top:" + y.toFixed(2) + '%" aria-pressed="false" aria-label="' + e(H.txt(w.name)) + '"><img src="img/wt-' + e(w.id) + '.webp" alt=""><span>' + e(H.txt(w.name)) + "</span></button>"; });
      h += '</div><div class="wr-out" aria-live="polite"><p class="wr-hint">Tap a world to hear how it sounds from here.</p></div></div>';
      return h;
    },
    mount: function (el, sid) {
      var C = ctx(), W = C.C.wfh, mem = WR[sid], out = el.querySelector(".wr-out"), svg = el.querySelector(".wr-lines");
      function pick(wid) {
        mem.w = wid; el.querySelectorAll(".wr-chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-w") === wid)); });
        var b = el.querySelector('.wr-chip[data-w="' + wid + '"]'), x = b.getAttribute("data-x"), y = b.getAttribute("data-y");
        svg.innerHTML = '<path d="M' + x + " " + y + " Q" + ((+x + 50) / 2 + 4) + " " + ((+y + 50) / 2 + 4) + " 50 50\" class=\"wr-th\"/>";
        var w = H.world(wid), line = (W[wid] || {})[sid] || "";
        var hh = '<p class="wr-k">' + e(H.txt(w.name)) + " · from here</p><p class=\"wr-l\">" + e(line) + '</p><button type="button" class="wr-climb" aria-expanded="' + mem.ladder + '">' + (mem.ladder ? "Close the ladder" : "Climb the ladder: " + e(H.txt(w.name)) + " across all eight") + "</button>";
        if (mem.ladder) hh += '<ol class="wr-lad">' + ORDER.slice().reverse().map(function (st) { var S2 = H.stage(st), name = S2 ? S2.name : "The early self", here = st === sid;
          return '<li class="' + (here ? "here" : "") + '"><span class="wr-sn">' + e(name) + (here ? " · you are reading" : "") + '</span><span class="wr-sl">' + e((W[wid] || {})[st] || "") + "</span>" + (here || !S2 ? "" : '<button type="button" data-act="nav" data-r="stage/' + e(st) + '/deeper" class="wr-go">Open</button>') + "</li>"; }).join("") + "</ol>";
        out.innerHTML = hh + '<p class="wr-note">' + e(C.C.wfhNote || "") + " " + "</p>";
        out.querySelector(".wr-climb").addEventListener("click", function () { mem.ladder = !mem.ladder; pick(wid); });
      }
      el.querySelectorAll(".wr-chip").forEach(function (b) { b.addEventListener("click", function () { pick(b.getAttribute("data-w")); }); });
      if (mem.w) pick(mem.w);
    }
  };
})();

/* PsyDev, part 11: stage page flows. World chips beside the painting (a line from here + the ladder),
   "How it lives in you" as cards that tip from gift into shadow, and dignity as a deck, one element at a time.
   Memory only; nothing saved. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, plain = H.plain, RM = H.RM();
  var ORDER = ["early", "diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"];
  function ctx() { return V.ctx ? V.ctx() : null; }
  function md(x) { return plain(x); }

  /* ---------- world chips + readout ---------- */
  var WC = {};
  R.chips = {
    html: function (sid) {
      var C = ctx(), W = C && C.C && C.C.wfh; if (!W) return "";
      var m = WC[sid] || (WC[sid] = { w: null, ladder: false }), s = H.stage(sid);
      return '<div class="wc" data-vz="chips" data-arg="' + e(sid) + '"><button type="button" class="wc-cast" data-cast="' + e(sid) + '" aria-label="Meet the role: the ' + e(s ? H.txt(s.name) : "") + '"><img src="img/cast/' + e(sid) + '.webp" alt="" decoding="async"></button><p class="wc-h">The Ten Worlds from here</p><div class="wc-list" role="group" aria-label="The Ten Worlds, as they feel from the ' + e(s ? s.name : "") + '">' +
        C.C.worlds.map(function (w) { var n = H.txt(w.name); return '<button type="button" class="wc-chip" data-w="' + e(w.id) + '" aria-pressed="' + (m.w === w.id) + '"><img src="img/wt-' + e(w.id) + '.webp" alt="" decoding="async"><span>' + e(n) + "</span></button>"; }).join("") + "</div></div>";
    },
    mount: function (el, sid) {
      var C = ctx(), W = C.C.wfh, m = WC[sid], out = document.getElementById("wc-out-" + sid); if (!out) return;
      function render() {
        el.querySelectorAll(".wc-chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-w") === m.w)); });
        if (!m.w) { out.innerHTML = ""; out.hidden = true; return; }
        out.hidden = false;
        var w = H.world(m.w), n = H.txt(w.name), h = '<div class="wo-head"><p class="wo-k">' + e(n) + ' · from here</p><button type="button" class="wo-x" aria-label="Close">×</button></div><p class="wo-l">' + e((W[m.w] || {})[sid] || "") + "</p>" +
          '<button type="button" class="wo-climb" aria-expanded="' + m.ladder + '">' + (m.ladder ? "Close the ladder" : "Climb the ladder: " + e(n) + " across all eight") + "</button>";
        if (m.ladder) h += '<ol class="wr-lad">' + ORDER.slice().reverse().map(function (st) { var S2 = H.stage(st), nm = S2 ? S2.name : "The early self", here = st === sid;
          return '<li class="' + (here ? "here" : "") + '"><span class="wr-sn">' + e(nm) + (here ? " · you are reading" : "") + '</span><span class="wr-sl">' + e((W[m.w] || {})[st] || "") + "</span>" + (here || !S2 ? "" : '<button type="button" class="wr-go" data-act="nav" data-r="stage/' + e(st) + '/deeper">Open</button>') + "</li>"; }).join("") + "</ol>" + '<p class="wr-note">' + e(C.C.wfhNote || "") + "</p>";
        out.innerHTML = h;
        out.querySelector(".wo-x").addEventListener("click", function () { var b = el.querySelector('.wc-chip[data-w="' + m.w + '"]'); m.w = null; m.ladder = false; render(); if (b) b.focus(); });
        out.querySelector(".wo-climb").addEventListener("click", function () { m.ladder = !m.ladder; render(); });
      }
      el.querySelectorAll(".wc-chip").forEach(function (b) { b.addEventListener("click", function () { var w = b.getAttribute("data-w"); if (m.w === w) { m.w = null; m.ladder = false; } else m.w = w; render(); }); });
      render();
    }
  };

  /* ---------- How it lives in you: tip from gift into shadow ---------- */
  var KEYS = ["mind", "others", "self", "body"], LAB = ["Mind", "With others", "With yourself", "Body"];
  function livesTable(s) { var sec = (s.understand || []).filter(function (x) { return /lives in you/.test(x.h); })[0], t = sec && sec.body.filter(function (b) { return b.t === "table"; })[0]; return t ? t.rows : null; }
  R.tip = {
    html: function (sid) {
      var s = H.stage(sid); if (!s || !s.v2) return ""; var rows = livesTable(s); if (!rows) return "";
      return '<div class="tc" data-vz="tip" data-arg="' + e(sid) + '"><p class="tc-hint">Each card opens on its gift. Press and hold <em>what sets it off</em>, and watch it tip into its shadow. Let go, and it settles. A quick tap keeps it tipped.</p><div class="tc-row">' +
        rows.map(function (r, i) {
          return '<article class="tc-card" data-i="' + i + '"><p class="tc-lab">' + LAB[i] + '</p><div class="tc-txt"><p class="tc-g"><span class="tc-k">Gift</span>' + md(r[1]) + '</p><p class="tc-s" aria-hidden="true"><span class="tc-k">Shadow</span>' + md(r[2]) + "</p></div>" +
            '<button type="button" class="tc-stone" aria-pressed="false"><span class="tc-dot" aria-hidden="true"></span><span><span class="tc-k">What sets it off</span>' + md(r[3]) + "</span></button></article>";
        }).join("") + "</div></div>";
    },
    mount: function (el) {
      el.querySelectorAll(".tc-card").forEach(function (card) {
        var b = card.querySelector(".tc-stone"), g = card.querySelector(".tc-g"), sh = card.querySelector(".tc-s"), on = false, t0 = 0, was = false, viaPtr = false;
        function set(v) { on = v; card.classList.toggle("tip", v); b.setAttribute("aria-pressed", String(v)); g.setAttribute("aria-hidden", String(v)); sh.setAttribute("aria-hidden", String(!v)); }
        b.addEventListener("pointerdown", function (ev) { viaPtr = true; was = on; t0 = performance.now(); set(true); try { b.setPointerCapture(ev.pointerId); } catch (x) {} });
        function rel() { if (!t0) return; var held = performance.now() - t0; t0 = 0; if (held > 350) set(false); else set(!was); }
        b.addEventListener("pointerup", rel); b.addEventListener("pointercancel", function () { t0 = 0; set(false); });
        b.addEventListener("click", function () { if (viaPtr) { viaPtr = false; return; } set(!on); });
      });
    }
  };

  /* ---------- Dignity: one element at a time ---------- */
  var DGID = [["identity", /identity/i], ["inclusion", /inclusion/i], ["safety", /safety/i], ["acknowledgment", /acknowledg/i], ["recognition", /recognition/i], ["fairness", /fairness/i], ["benefit", /benefit/i], ["understanding", /understanding/i], ["independence", /independence/i], ["accountability", /accountability/i]];
  function dgId(name) { var n = H.txt(name); for (var i = 0; i < DGID.length; i++) if (DGID[i][1].test(n)) return DGID[i][0]; return ""; }
  var DK = {};
  R.deck = {
    html: function (sid) {
      var s = H.stage(sid), D = s && s.deeper, t = D && (D.dignity || []).filter(function (b) { return b.t === "table"; })[0]; if (!t) return "";
      var cards = t.rows.map(function (r) {
        var id = dgId(r[0]), n = 0; DGID.forEach(function (x, k) { if (x[0] === id) n = k + 1; });
        return '<article class="dk-card" aria-label="' + e(H.txt(r[0])) + '">' + (n ? '<div class="dk-pic" data-s="0"><img class="dk-img" src="img/dg/' + e(sid) + "-" + n + '.webp" alt="" loading="lazy" decoding="async"></div>' : "") + '<h3 class="dk-h">' + md(r[0]) + "</h3>" +
          '<ol class="dk-steps"><li class="on"><span class="tc-k">Honors it when</span>' + md(r[1]) + '</li><li><span class="tc-k">Misses it when</span>' + md(r[2]) + '</li><li><span class="tc-k">Try</span>' + md(r[3]) + "</li></ol>" +
          '<button type="button" class="dk-more">When it’s missed <span aria-hidden="true">→</span></button></article>';
      });
      var X = D.experiment;
      if (X && X.length) {
        var tb = X.filter(function (b) { return b.t === "table"; })[0], ps = X.filter(function (b) { return b.t === "p"; });
        cards.push('<article class="dk-card dk-test" aria-label="Test it this week"><img class="dk-seal" src="img/dg/' + e(sid) + '-icon.webp" alt="" loading="lazy" decoding="async"><h3 class="dk-h">Test it this week</h3>' + (ps[0] ? "<p>" + md(ps[0].x) + "</p>" : "") +
          (tb ? '<dl class="dk-map">' + tb.rows.map(function (r) { return "<dt>" + md(r[0]) + "</dt><dd>" + md(r[1]) + "</dd>"; }).join("") + "</dl>" : "") + (ps[1] ? "<p>" + md(ps[1].x) + "</p>" : "") + "</article>");
      }
      cards.unshift('<article class="dk-card dk-back" aria-label="The ' + e(s.name) + ' deck"><button type="button" class="dk-open"><img class="dk-img" src="img/dg/' + e(sid) + '-back.webp" alt="" decoding="async"><span class="dk-ol">Ten ways dignity is honored, and missed, from here. <b>Open the deck →</b></span></button></article>');
      return '<div class="dk" data-vz="deck" data-arg="' + e(sid) + '"><div class="dk-strip" tabindex="0" aria-label="Dignity elements, one at a time. Swipe or use the arrow keys.">' + cards.join("") + '</div><div class="dk-nav"><button type="button" class="dk-arr" data-d="-1" aria-label="Previous">←</button><div class="dk-dots" aria-hidden="true">' +
        cards.map(function (_, i) { return "<span" + (i ? "" : ' class="on"') + "></span>"; }).join("") + '</div><button type="button" class="dk-arr" data-d="1" aria-label="Next">→</button></div></div>';
    },
    mount: function (el, sid) {
      var strip = el.querySelector(".dk-strip"), cards = el.querySelectorAll(".dk-card"), dots = el.querySelectorAll(".dk-dots span"), m = DK[sid] || (DK[sid] = { i: 0, st: {} });
      function go(i, smooth) { i = Math.max(0, Math.min(cards.length - 1, i)); strip.scrollTo({ left: cards[i].offsetLeft - strip.offsetLeft, behavior: smooth && !RM ? "smooth" : "auto" }); }
      function mark() { var x = strip.scrollLeft, best = 0, bd = 1e9; cards.forEach(function (c, i) { var d = Math.abs(c.offsetLeft - strip.offsetLeft - x); if (d < bd) { bd = d; best = i; } }); m.i = best; dots.forEach(function (d, i) { d.className = i === best ? "on" : ""; }); }
      var tm; strip.addEventListener("scroll", function () { clearTimeout(tm); tm = setTimeout(mark, 60); });
      el.querySelectorAll(".dk-arr").forEach(function (b) { b.addEventListener("click", function () { go(m.i + +b.getAttribute("data-d"), true); }); });
      strip.addEventListener("keydown", function (ev) { var k = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (k) { ev.preventDefault(); go(m.i + k, true); } });
      cards.forEach(function (c, ci) {
        var op = c.querySelector(".dk-open"); if (op) op.addEventListener("click", function () { go(1, true); });
        var li = c.querySelectorAll(".dk-steps li"), b = c.querySelector(".dk-more"), pic = c.querySelector(".dk-pic"); if (!b) return; var n = m.st[ci] || 0;
        function show() { if (pic) pic.setAttribute("data-s", String(n)); li.forEach(function (l, j) { l.classList.toggle("on", j <= n); l.hidden = j > n; }); b.innerHTML = n === 0 ? 'When it’s missed <span aria-hidden="true">→</span>' : n === 1 ? 'What to try <span aria-hidden="true">→</span>' : "Start again"; }
        b.addEventListener("click", function () { n = n >= 2 ? 0 : n + 1; m.st[ci] = n; show(); }); show();
      });
      requestAnimationFrame(function () { go(m.i, false); mark(); });
    }
  };
})();

/* PsyDev, part 12: the other seven stage scenes. Each is a small state machine over its own painting (memory only):
   early self = grab and guard (hold / open), Expert = perfect it / good enough (tap the flaws, tap the one at ease),
   Achiever = close the gap / rest, Pluralist = see through their eyes, Strategist = trace the system (a loop that returns),
   Construct-Aware = peel the frame, Unitive = be with it (stillness). */
(function () {
  "use strict";
  var X = App.viz.stg; if (!X) return;
  var SS = X.SS, MS = X.MS, RM = App.viz.h.RM(), ease = X.ease;
  var CW = 1200, CHS = 960, UW = 600, UH = 480;
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  /* paint percent (of the square painting) -> scene units (600 x 480) */
  function Qf(id) { var c = SS[id].crop; return function (px, py) { return [(px - c[0]) / c[2] * UW, (py - c[1]) / (c[2] * .8) * UH]; }; }
  function frames(id, list) {
    var q = Qf(id), c = SS[id].crop, out = list.map(function (f) { var w = f[2] / c[2] * UW, h = w * .8, p = q(f[0], f[1]); return [cl(p[0] - w / 2, 0, UW - w), cl(p[1] - h / 2, 0, UH - h), w, h]; });
    out.push([0, 0, UW, UH]); return out;
  }
  function reg(id, crop, fp, alt, extra) {
    var o = { img: "img/s3-" + id + ".webp", crop: crop, ch: CHS, bg: "#d8c49c", alt: alt }; for (var k in extra) o[k] = extra[k]; SS[id] = o; SS[id].fr = frames(id, fp);
  }
  function pt(id, list) { var q = Qf(id); return list.map(function (p) { return q(p[0], p[1]); }); }
  function curve(g, a, b, bend) { var mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * bend, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * bend; return [mx, my]; }
  function qs(a, m, b, t) { var u = 1 - t; return [u * u * a.x + 2 * u * t * m.x + t * t * b.x, u * u * a.y + 2 * u * t * m.y + t * t * b.y]; }
  function qpt(a, m, b, t) { var u = 1 - t; return [u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], u * u * a[1] + 2 * u * t * m[1] + t * t * b[1]]; }
  function ring(g, p, r, col, a, lw, toS, U) { var s = toS(p[0], p[1]); g.strokeStyle = "rgba(" + col + "," + a + ")"; g.lineWidth = lw; g.beginPath(); g.arc(s.x, s.y, r * U, 0, 7); g.stroke(); return s; }
  function pennant(g, p, h, col, toS, U, k) { var a = toS(p[0], p[1]), b = toS(p[0], p[1] - h); g.strokeStyle = "rgba(" + col + ",.95)"; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.fillStyle = "rgba(" + col + ",.9)"; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x + h * .55 * U, b.y + h * .18 * U); g.lineTo(b.x, b.y + h * .36 * U); g.fill(); }

  /* ======================= EARLY SELF: grab and guard ======================= */
  reg("early", [2, 14, 96], [[50, 55, 78], [50, 55, 90]], "Inside a gold ring around an old tree, a figure hugs a heap of treasures, a tiger at the root. A woman and a man stand outside on each side, reaching in. The figure in the middle is yours to hold.", {});
  var E = {};
  MS.early = {
    init: function () { var q = Qf("early"); E.c = q(50, 53); E.R = 25 / 96 * UW; E.f = pt("early", [[17, 69], [25, 73], [79, 60], [88, 64]]); return { grip: 0, drag: false, open: 0, opened: 0, rings: 0, rw: 0, t: 0 }; },
    cap: function (S, d) {
      if (d === 2) return S.rings ? "Wide: each of them carries something of their own. Everyone starts here, holding on." : "Step all the way back. The ring is one small circle in a big hillside. Tap the painting.";
      if (S.drag && S.grip > .5) return "Held tight: it's safe, and nobody can come near.";
      if (S.drag) return "Holding on…";
      if (S.open > .6) return "Open hand: still yours, and now there's someone to share it with.";
      return d === 1 ? "Press and hold the one in the middle. Then let go." : "Press and hold the one in the middle.";
    },
    step: function (S, dt, d) {
      S.t += dt;
      if (S.drag) S.grip = Math.min(1, S.grip + dt * (RM ? 9 : .75)); else S.grip = Math.max(0, S.grip - dt * (RM ? 9 : .9));
      S.open += ((S.opened && !S.drag ? 1 : 0) - S.open) * Math.min(1, dt * (RM ? 20 : 2.2));
      S.rw += ((S.rings ? 1 : 0) - S.rw) * Math.min(1, dt * (RM ? 20 : 2.5));
    },
    down: function (S, u, d) { if (d === 2) return false; if (dist([u.x, u.y], E.c) < E.R * .7) { S.drag = true; S.opened = 0; return true; } return false; },
    move: function () {}, up: function (S) { if (!S.drag) return; S.drag = false; S.ju = 1; if (S.grip > .25) S.opened = 1; },
    tap: function (S, d) { if (S.ju) { S.ju = 0; return; } if (d === 2) { S.rings = S.rings ? 0 : 1; return; } S.opened = S.opened ? 0 : 1; },
    key: function (S, d) { if (d === 2) return this.tap(S, d); if (S.opened) { S.opened = 0; S.grip = 1; } else { S.opened = 1; S.grip = 0; } },
    draw: function (g, c, S, d, k, glow, toS) {
      var U = CW / c.w, ct = toS(E.c[0], E.c[1]), R = E.R * U, gr = S.grip, op = S.open;
      if (gr > .02) {
        var rg = g.createRadialGradient(ct.x, ct.y, R * .35, ct.x, ct.y, R * (1 - .1 * gr)); rg.addColorStop(0, "rgba(40,20,10,0)"); rg.addColorStop(1, "rgba(40,20,10," + (.34 * gr) + ")");
        g.fillStyle = rg; g.beginPath(); g.arc(ct.x, ct.y, R * (1 - .1 * gr), 0, 7); g.fill();
        g.strokeStyle = "rgba(60,26,14," + (.6 * gr) + ")"; g.lineWidth = (5 + 12 * gr) * k; g.beginPath(); g.arc(ct.x, ct.y, R * (1 - .1 * gr), 0, 7); g.stroke();
        glow(ct.x, ct.y, 70 * U, .3 * gr, "214,70,44");
        E.f.forEach(function (f) { var s = toS(f[0], f[1]); glow(s.x, s.y, 46 * U / 2, .5 * gr, "216,196,156"); });
      }
      if (op > .02) {
        g.globalCompositeOperation = "lighter"; glow(ct.x, ct.y, 90 * U, .32 * op, "255,214,120"); g.globalCompositeOperation = "source-over";
        E.f.forEach(function (f, i) { var b = toS(f[0], f[1] - 12), m = curve(g, [E.c[0], E.c[1]], [f[0], f[1]], i < 2 ? -.18 : .18), ms = toS(m[0], m[1]), ex = ct.x + (b.x - ct.x) * op, ey = ct.y + (b.y - ct.y) * op;
          g.strokeStyle = "rgba(228,190,90," + (.9 * op) + ")"; g.lineWidth = 2.4 * k; g.beginPath(); g.moveTo(ct.x, ct.y); g.quadraticCurveTo((ct.x + ex) / 2, Math.min(ct.y, ey) - 22 * k, ex, ey); g.stroke();
          g.globalCompositeOperation = "lighter"; glow(ex, ey, 24 * k * 2, .5 * op, "255,214,120"); g.globalCompositeOperation = "source-over"; });
      }
      if (S.rw > .02) E.f.forEach(function (f) { ring(g, [f[0], f[1] - 12], 20, "228,190,90", .85 * S.rw, 2.4 * k, toS, U); });
      if (!gr && !op && !S.rw && d < 2) glow(ct.x, ct.y, 60 * U, .12 + .06 * Math.sin(S.t * 2), "255,214,120");
    }
  };

  /* ======================= EXPERT: perfect it / good enough ======================= */
  reg("expert", [0, 14, 100], [[50, 52, 84], [50, 52, 94]], "Three people work a golden pine tree on bamboo scaffolding and a ladder. A man sits at ease on a rock to the right, watching. Red marks show what is not yet perfect. They are yours to fix.", { tap: true });
  var X1 = {};
  MS.expert = {
    init: function () { X1.F = pt("expert", [[22, 26], [37, 18], [54, 24], [20, 47], [43, 55], [62, 45], [75, 59], [86, 66], [29, 62], [48, 38], [66, 66], [57, 52]]); X1.man = Qf("expert")(86, 79); X1.mid = Qf("expert")(46, 44);
      return { act: [0, 1, 3, 4, 5, 7], next: 2, fixed: 0, enough: 0, fl: [], t: 0, far: 0 }; },
    cap: function (S, d) {
      if (d === 2) return S.far ? "From far away, the marks are small, and the tree is whole." : "Step back. Tap the painting to see the tree from far.";
      if (S.enough > .5) return "Good enough. The marks soften into gold, and the tree stands.";
      if (S.fixed) return "Fixed " + S.fixed + ". Another one found. There is always another.";
      return d === 1 ? "Tap a mark to fix it. Notice what happens. Then look at the man on the rock." : "Tap a red mark to fix it.";
    },
    step: function (S, dt) { S.t += dt; S.fl = S.fl.filter(function (f) { f.t += dt; return f.t < 1.2; }); S.e2 = (S.e2 || 0) + (S.enough - (S.e2 || 0)) * Math.min(1, dt * (RM ? 20 : 2)); S.fa = (S.fa || 0) + (S.far - (S.fa || 0)) * Math.min(1, dt * (RM ? 20 : 2)); },
    down: function () { return false; },
    tap: function (S, d) {
      if (d === 2) { S.far = S.far ? 0 : 1; return; }
      var u = [S.pu.x, S.pu.y];
      if (dist(u, X1.man) < 52) { S.enough = S.enough ? 0 : 1; return; }
      if (S.enough) return;
      for (var i = 0; i < S.act.length; i++) if (dist(u, X1.F[S.act[i]]) < 36) { var f = X1.F[S.act[i]]; S.fl.push({ x: f[0], y: f[1], t: 0 }); S.fixed++; S.act[i] = S.next % X1.F.length; S.next++; return; }
    },
    key: function (S, d) { if (d === 2) return this.tap(S, d); S.enough = S.enough ? 0 : 1; },
    draw: function (g, c, S, d, k, glow, toS) {
      var U = CW / c.w, e = S.e2 || 0, fa = S.fa || 0, s = 1 - .55 * fa;
      if (e > .02) { var m = toS(X1.mid[0], X1.mid[1]); g.globalCompositeOperation = "lighter"; glow(m.x, m.y, 250 * U, .2 * e, "240,200,100"); g.globalCompositeOperation = "source-over"; }
      S.act.forEach(function (ix) { var p = X1.F[ix], a = (1 - e); var col = e > .3 ? "228,190,90" : "196,52,34"; var r = (17 + 2 * Math.sin(S.t * 3 + ix)) * s * (1 + .5 * e);
        ring(g, p, r, col, (.9 * a + .4 * e) * (1 - .2 * fa), 3.2 * k, toS, U); if (a > .1) { var q = toS(p[0], p[1]); glow(q.x, q.y, 22 * U * s, .22 * a, "230,70,50"); } });
      S.fl.forEach(function (f) { var q = toS(f.x, f.y), a = 1 - f.t / 1.2; g.globalCompositeOperation = "lighter"; glow(q.x, q.y, (20 + 40 * f.t) * U, .7 * a, "255,214,120"); g.globalCompositeOperation = "source-over"; });
      if (!S.enough && d < 2) ring(g, X1.man, 24 + 3 * Math.sin(S.t * 2), "255,248,225", .28 + .16 * Math.sin(S.t * 2), 2 * k, toS, U);
    }
  };

  /* ======================= ACHIEVER: close the gap / rest ======================= */
  reg("achiever", [0, 14, 100], [[62, 58, 78], [56, 58, 92]], "A climber stretches toward a flag on a rocky ledge; a higher flag waits on a far peak. Below, in the shade of a great tree, someone rests with a cup of tea while a village goes about its day. The climber and the one resting are yours to touch.", { tap: true });
  var A = {};
  MS.achiever = {
    init: function () { var q = Qf("achiever"); A.man = q(66, 72); A.rest = q(30, 73); A.flags = pt("achiever", [[78, 59], [93, 34], [96, 24], [89, 17]]); A.trail = pt("achiever", [[63, 79], [57, 84], [51, 88], [44, 90]]); return { reach: 0, rest: 0, r2: 0, t: 0, trail: 0, tr2: 0, ra: 0 }; },
    cap: function (S, d) {
      if (d === 2) return S.trail ? "Behind him: every flag he already reached, each one smaller than it felt." : "Step all the way back. Tap the painting to see where he has been.";
      if (S.rest) return "Rest: the flags stay where they are, and so does he. The day goes on.";
      if (S.reach >= 3) return "Reached it, again. The next one is always already in view.";
      if (S.reach) return S.reach === 1 ? "Reached it. And the next flag is already in view." : "Reached it. Another one, higher.";
      return d === 1 ? "Tap the climber. Then tap the one resting under the tree." : "Tap the climber to reach the flag.";
    },
    step: function (S, dt) { S.t += dt; S.r2 += (S.rest - S.r2) * Math.min(1, dt * (RM ? 20 : 1.8)); S.tr2 += (S.trail - S.tr2) * Math.min(1, dt * (RM ? 20 : 2)); S.ra += (S.reach - S.ra) * Math.min(1, dt * (RM ? 20 : 1.4)); },
    down: function () { return false; },
    tap: function (S, d) {
      if (d === 2) { S.trail = S.trail ? 0 : 1; return; }
      var u = [S.pu.x, S.pu.y];
      if (dist(u, A.rest) < 55) { S.rest = S.rest ? 0 : 1; return; }
      if (dist(u, A.man) < 50) { S.rest = 0; S.reach = Math.min(3, S.reach + 1); }
    },
    key: function (S, d) { if (d === 2) return this.tap(S, d); if (S.rest) S.rest = 0; else if (S.reach < 3) S.reach++; else S.rest = 1; },
    draw: function (g, c, S, d, k, glow, toS) {
      var U = CW / c.w, r2 = S.r2, live = 1 - r2, ra = S.ra;
      var n = Math.min(S.reach + 1, A.flags.length);
      for (var i = 0; i < n; i++) { var p = A.flags[i], done = i < S.reach, big = i === S.reach;
        if (i >= 1) pennant(g, [p[0], p[1] + 8], 22 - 3 * i, done ? "228,190,90" : "214,60,40", toS, U, k);
        var q = toS(p[0], p[1] - 12); g.globalCompositeOperation = "lighter"; glow(q.x, q.y, (big ? 34 : 22) * U * (1 + .15 * Math.sin(S.t * 3)), (done ? .2 : .5) * live, done ? "255,214,120" : "255,120,80"); g.globalCompositeOperation = "source-over"; }
      if (S.reach && live > .05) { g.setLineDash([6 * k, 8 * k]); g.strokeStyle = "rgba(228,190,90," + (.8 * live) + ")"; g.lineWidth = 2 * k; g.beginPath(); var a = toS(A.man[0] + 14, A.man[1] - 22); g.moveTo(a.x, a.y);
        for (var j = 0; j < Math.min(S.reach + 1, A.flags.length); j++) { var f = toS(A.flags[j][0], A.flags[j][1] - 10), m = toS((A.flags[j][0] + (j ? A.flags[j - 1][0] : A.man[0])) / 2 + 20, (A.flags[j][1] + (j ? A.flags[j - 1][1] : A.man[1])) / 2); g.quadraticCurveTo(m.x, m.y, f.x, f.y); }
        g.stroke(); g.setLineDash([]); }
      if (r2 > .02) { var q2 = toS(A.rest[0], A.rest[1]); g.globalCompositeOperation = "lighter"; glow(q2.x, q2.y, 120 * U, .3 * r2, "255,214,120"); g.globalCompositeOperation = "source-over";
        for (var s = 0; s < 3; s++) { var ph = (S.t * .35 + s / 3) % 1, sp = toS(A.rest[0] + 24 + 5 * Math.sin(ph * 9 + s), A.rest[1] - 14 - ph * 36); glow(sp.x, sp.y, 8 * U, .35 * r2 * (1 - ph), "255,252,240"); } }
      else if (!S.reach && d < 2) { var h = toS(A.man[0], A.man[1]); ring(g, [A.man[0], A.man[1]], 26 + 3 * Math.sin(S.t * 2), "255,248,225", .3 + .15 * Math.sin(S.t * 2), 2 * k, toS, U); }
      if (S.tr2 > .02) A.trail.forEach(function (p, i) { pennant(g, p, 15 - 3 * i, "228,190,90", toS, U, k); });
    }
  };

  /* ======================= PLURALIST: see through their eyes ======================= */
  reg("pluralist", [0, 17, 100], [[55, 62, 80], [50, 62, 94]], "A great pine with bright threads running through it. A girl, an old man and a woman stand by the trunk; a man holding threads, a woman and another man stand to the right, with deer. Each is looking at something. Each is yours to see through.", { tap: true });
  var P = {};
  var PL = ["From down low, the tree is the whole sky.", "From behind the trunk, he sees the bark: years of weather.", "He sees the people under the tree, small and far, tied to him by threads.", "She looks up at the falls and the deer. For her, the tree is the edge of the picture."];
  MS.pluralist = {
    init: function () { var q = Qf("pluralist"); P.p = pt("pluralist", [[36, 77], [38, 63], [73, 70], [88, 71]]); P.f = pt("pluralist", [[31, 24], [31, 50], [38, 70], [82, 48]]); return { sel: -1, seen: [0, 0, 0, 0], all: 0, a2: 0, t: 0, v: 0 }; },
    cap: function (S, d) {
      var n = S.seen.reduce(function (a, b) { return a + b; }, 0);
      if (d === 2) return S.all ? "All four at once: the lines cross. Same valley, four centres." : "Step all the way back. Tap the painting to see everyone's gaze at once.";
      if (S.sel >= 0) return PL[S.sel] + (n >= 4 ? " Same valley, four centres. Where will you stand?" : "");
      return d === 1 ? "Tap each person to see what they are looking at." : "Tap a person to see through their eyes.";
    },
    step: function (S, dt) { S.t += dt; S.v += ((S.sel >= 0 ? 1 : 0) - S.v) * Math.min(1, dt * (RM ? 20 : 4)); S.a2 += (S.all - S.a2) * Math.min(1, dt * (RM ? 20 : 2)); },
    down: function () { return false; },
    tap: function (S, d) {
      if (d === 2) { S.all = S.all ? 0 : 1; return; }
      var u = [S.pu.x, S.pu.y], best = -1, bd = 52;
      P.p.forEach(function (p, i) { var q = dist(u, p); if (q < bd) { bd = q; best = i; } });
      if (best >= 0) { S.sel = S.sel === best ? -1 : best; if (S.sel >= 0) S.seen[best] = 1; }
    },
    key: function (S, d) { if (d === 2) return this.tap(S, d); S.sel = S.sel >= 3 ? -1 : S.sel + 1; if (S.sel >= 0) S.seen[S.sel] = 1; },
    draw: function (g, c, S, d, k, glow, toS) {
      var U = CW / c.w, v = S.v, a2 = S.a2;
      if (v > .02 && d < 2) { g.fillStyle = "rgba(30,20,10," + (.28 * v) + ")"; g.fillRect(0, 0, CW, CHS); }
      function sight(i, al, col) { var a = P.p[i], b = P.f[i], m = curve(g, a, b, .2), A1 = toS(a[0], a[1] - 14), B1 = toS(b[0], b[1]), M1 = toS(m[0], m[1]);
        g.setLineDash([10 * k, 7 * k]); g.lineDashOffset = -S.t * 40 * k; g.strokeStyle = "rgba(" + col + "," + al + ")"; g.lineWidth = 3.8 * k; g.beginPath(); g.moveTo(A1.x, A1.y); g.quadraticCurveTo(M1.x, M1.y, B1.x, B1.y); g.stroke(); g.setLineDash([]);
        g.globalCompositeOperation = "lighter"; glow(B1.x, B1.y, 46 * U / 1.4, .55 * al, col); glow(A1.x, A1.y, 30 * U / 1.4, .4 * al, col); g.globalCompositeOperation = "source-over"; }
      if (d < 2 && S.sel >= 0) sight(S.sel, v, "255,214,120");
      if (a2 > .02) ["255,214,120", "130,200,255", "255,150,120", "170,230,150"].forEach(function (col, i) { sight(i, .75 * a2, col); });
      if (d < 2) P.p.forEach(function (p, i) { if (i !== S.sel) ring(g, p, 20 + 2 * Math.sin(S.t * 2 + i), "255,248,225", S.seen[i] ? .18 : .4 + .15 * Math.sin(S.t * 2 + i), 2 * k, toS, U); });
    }
  };

  /* ======================= STRATEGIST: trace the system ======================= */
  reg("strategist", [0, 12, 100], [[47, 54, 74], [50, 56, 92]], "A great tree full of small rooms and windows, people watching from each, with colored roads winding from its roots and a river falling on the right. A man at the crossroads points. Every place on the tree, the roads and the river is yours to touch.", { tap: true });
  var ST = {};
  var SL = [0, 1, 2, 3, 4, 5];
  MS.strategist = {
    init: function () { ST.n = pt("strategist", [[56, 83], [33, 74], [41, 56], [21, 41], [47, 22], [73, 66]]); return { start: -1, s: 0, lit: [0, 0, 0, 0, 0, 0], t: 0, done: 0, me: 0, m2: 0 }; },
    cap: function (S, d) {
      if (d === 2) return S.me ? "You are one of the places on the loop. What you change comes back to you." : "Step all the way back. Tap the painting to find yourself in it.";
      if (S.start < 0) return d === 1 ? "Tap any place on the tree, the road or the river." : "Tap a place on the tree.";
      if (S.done) return "It came back to where it started, and not the same: it took a trip through the whole.";
      return "Watch where it goes.";
    },
    step: function (S, dt) {
      S.t += dt; S.m2 += (S.me - S.m2) * Math.min(1, dt * (RM ? 20 : 2.5));
      if (S.start >= 0 && !S.done) { S.s += dt * (RM ? 8 : .85); if (S.s >= SL.length) { S.s = SL.length; S.done = S.t; } }
      for (var i = 0; i < 6; i++) S.lit[i] = Math.max(0, S.lit[i] - dt * .35);
      if (S.start >= 0 && !S.done) { var seg = Math.floor(S.s); for (var j = 0; j <= Math.min(seg, 5); j++) S.lit[(S.start + j) % 6] = 1; }
      if (S.done && S.start >= 0) S.lit[S.start] = Math.max(S.lit[S.start], .9 - Math.min(.9, (S.t - S.done) * .25));
    },
    down: function () { return false; },
    tap: function (S, d) {
      if (d === 2) { S.me = S.me ? 0 : 1; return; }
      var u = [S.pu.x, S.pu.y], best = -1, bd = 46; ST.n.forEach(function (p, i) { var q = dist(u, p); if (q < bd) { bd = q; best = i; } });
      if (best >= 0) { S.start = best; S.s = 0; S.done = 0; S.lit = [0, 0, 0, 0, 0, 0]; }
    },
    key: function (S, d) { if (d === 2) return this.tap(S, d); S.start = (S.start + 1) % 6; S.s = 0; S.done = 0; S.lit = [0, 0, 0, 0, 0, 0]; },
    draw: function (g, c, S, d, k, glow, toS) {
      var U = CW / c.w;
      function node(i) { return ST.n[(S.start + i) % 6]; }
      if (S.start >= 0) {
        var full = Math.floor(S.s), part = S.s - full, col = S.done ? "240,150,130" : "255,214,120";
        for (var i = 0; i < 6; i++) { var a = node(i), b = node(i + 1), m = curve(g, a, b, .22), A1 = toS(a[0], a[1]), B1 = toS(b[0], b[1]), M1 = toS(m[0], m[1]);
          g.strokeStyle = "rgba(" + col + "," + (i < full ? .8 : (i === full && !S.done ? .8 : .18)) + ")"; g.lineWidth = (i < full ? 3 : 1.4) * k; g.setLineDash(i < full || i === full ? [] : [5 * k, 7 * k]); g.beginPath(); g.moveTo(A1.x, A1.y);
          if (i < full || S.done) g.quadraticCurveTo(M1.x, M1.y, B1.x, B1.y); else if (i === full) { var steps = 18, n2 = Math.max(1, Math.round(steps * part)); for (var q = 1; q <= n2; q++) { var p2 = qs(A1, M1, B1, q / n2 * part); g.lineTo(p2.x, p2.y); } }
          else g.quadraticCurveTo(M1.x, M1.y, B1.x, B1.y); g.stroke(); g.setLineDash([]); }
        if (!S.done && full < 6) { var a3 = node(full), b3 = node(full + 1), m3 = curve(g, a3, b3, .22), hp = qs(toS(a3[0], a3[1]), toS(m3[0], m3[1]), toS(b3[0], b3[1]), part); g.globalCompositeOperation = "lighter"; glow(hp[0], hp[1], 34 * U / 1.5, .9, "255,230,150"); g.globalCompositeOperation = "source-over"; }
      }
      ST.n.forEach(function (p, i) { var l = S.lit[i], q = toS(p[0], p[1]);
        if (l > .02) { g.globalCompositeOperation = "lighter"; glow(q.x, q.y, 46 * U / 1.5, .6 * l, S.done ? "255,150,130" : "255,214,120"); g.globalCompositeOperation = "source-over"; }
        ring(g, p, 13 + (S.m2 > .5 && i === 0 ? 8 * (1 + Math.sin(S.t * 3)) / 2 + 3 : 0), "255,248,225", .35 + .2 * Math.sin(S.t * 2 + i) + l * .4, 2 * k, toS, U); });
      if (S.m2 > .02) { var me = toS(ST.n[0][0], ST.n[0][1]); g.globalCompositeOperation = "lighter"; glow(me.x, me.y, 70 * U / 1.4, .45 * S.m2, "255,214,120"); g.globalCompositeOperation = "source-over"; }
    }
  };

  /* ======================= CONSTRUCT-AWARE: peel the frame ======================= */
  reg("construct-aware", [0, 14, 100], [[55, 58, 78], [50, 56, 92]], "A painted page curls back like a scroll. Underneath, people dance with a tiger beneath a golden tree; outside the page, a plain drawn village and a man pulling the page back. Drag the page to peel it.", {});
  var C2 = {};
  MS["construct-aware"] = {
    init: function () { C2.poly = pt("construct-aware", [[6, 14], [20, 8], [82, 8], [85, 14], [80, 38], [70, 52], [60, 62], [46, 72], [40, 77], [30, 94], [22, 96], [10, 90], [5, 80]]); C2.hand = Qf("construct-aware")(66, 69); C2.xl = Qf("construct-aware")(6, 0)[0]; C2.xr = Qf("construct-aware")(86, 0)[0];
      return { p: .3, drag: false, sx: 0, p0: 0, curl: 0, t: 0, cn: 0, c4: 0 }; },
    cap: function (S, d) {
      if (d === 2) return S.cn ? "Every frame has an edge, this one too." : "Step all the way back. Tap the painting.";
      if (S.p > .97) return S.curl > .4 ? "Peeled. And look: the edge of this picture is curling, too." : "Peeled…";
      if (S.drag || (S.p > .5)) return "Under the story, another picture.";
      return d === 1 ? "Drag the page to the right to peel it. The one pulling is in the picture, too." : "Drag the page to the right.";
    },
    step: function (S, dt) { S.t += dt; if (S.p > .97) S.curl = Math.min(1, S.curl + dt * (RM ? 9 : .5)); else S.curl = Math.max(0, S.curl - dt * .8); S.c4 += (S.cn - S.c4) * Math.min(1, dt * (RM ? 20 : 2)); },
    down: function (S, u, d) { if (d === 2) return false; if (dist([u.x, u.y], C2.hand) < 80 || u.x > C2.xl) { S.drag = true; S.sx = u.x; S.p0 = S.p; return true; } return false; },
    move: function (S, u) { if (S.drag) S.p = cl(S.p0 + (u.x - S.sx) / 240, 0, 1); },
    up: function (S) { S.drag = false; },
    tap: function (S, d) { if (d === 2) S.cn = S.cn ? 0 : 1; },
    key: function (S, d) { if (d === 2) return this.tap(S, d); S.p = S.p > .5 ? 0 : 1; },
    draw: function (g, c, S, d, k, glow, toS) {
      var U = CW / c.w, xb = C2.xl + S.p * (C2.xr - C2.xl), tl = toS(xb, 0);
      if (S.p < .995) {
        g.save(); g.beginPath(); C2.poly.forEach(function (q, i) { var s = toS(q[0], q[1]); i ? g.lineTo(s.x, s.y) : g.moveTo(s.x, s.y); }); g.closePath(); g.clip();
        g.fillStyle = "rgba(226,210,176,.66)"; g.fillRect(tl.x, 0, CW - tl.x, CHS);
        g.strokeStyle = "rgba(120,96,60,.18)"; g.lineWidth = 1 * k; g.beginPath(); for (var y = -CHS; y < CHS * 2; y += 14 * k * 2) { g.moveTo(tl.x, y); g.lineTo(CW, y - 120); } g.stroke();
        var gr = g.createLinearGradient(tl.x - 20 * k * 2, 0, tl.x + 6 * k * 2, 0); gr.addColorStop(0, "rgba(255,226,140,0)"); gr.addColorStop(.7, "rgba(255,226,140,.8)"); gr.addColorStop(1, "rgba(150,110,40,.5)"); g.fillStyle = gr; g.fillRect(tl.x - 20 * k * 2, 0, 26 * k * 2, CHS);
        g.restore();
      }
      var show = d === 2 ? S.c4 : S.curl, n = d === 2 ? (S.cn ? 4 : 1) : 1;
      if (show > .02) for (var i = 0; i < n; i++) { var sz = (110 + 80 * show) * 1, x0 = i % 2 ? 0 : CW, y0 = i < 2 ? CHS : 0, sx = i % 2 ? 1 : -1, sy = i < 2 ? -1 : 1;
        g.save(); g.globalAlpha = Math.min(1, show * 1.4); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + sx * sz, y0); g.lineTo(x0, y0 + sy * sz); g.closePath(); g.fillStyle = "rgba(228,212,178,.98)"; g.shadowColor = "rgba(40,24,10,.5)"; g.shadowBlur = 16; g.fill(); g.shadowBlur = 0; g.strokeStyle = "rgba(214,170,70,.95)"; g.lineWidth = 3 * k; g.stroke(); g.restore(); }
      if (!S.drag && S.p < .95 && d < 2) ring(g, C2.hand, 26 + 3 * Math.sin(S.t * 2), "255,248,225", .35, 2 * k, toS, U);
    }
  };

  /* ======================= UNITIVE: be with it ======================= */
  reg("unitive", [0, 8.5, 100], [[50, 62, 76], [50, 58, 92]], "A great tree at dusk and dawn, its roots spread over a golden path. A person walks beneath with a branch in hand; a tiger rests; birds and cranes are everywhere. The sun sets on the left while the moon rises on the right. Hold still on the painting.", {});
  var UN = {};
  MS.unitive = {
    init: function () { var q = Qf("unitive"); UN.me = q(55, 78); UN.seed = []; for (var i = 0; i < 64; i++) { var r1 = (Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = (Math.sin(i * 78.233) * 12345.6789) % 1, r3 = (Math.sin(i * 39.346) * 9876.5) % 1; UN.seed.push([Math.abs(r1), Math.abs(r2), Math.abs(r3)]); }
      return { calm: 0, drag: false, lx: 0, ly: 0, lt: 0, scat: 0, t: 0, night: 0, n2: 0, px: 300, py: 240 }; },
    cap: function (S, d) {
      if (d === 2) return S.night ? "Day, then night. The tree is the same tree." : "Step all the way back. Tap the painting to let the light change.";
      if (S.scat > .4) return "Movement scatters it. Hold still.";
      if (S.calm > .75) return "Nothing was added. It was already here.";
      if (S.drag) return "Stay…";
      return d === 1 ? "Put a finger on the painting, and keep it still." : "Hold a finger on the painting, and keep still.";
    },
    step: function (S, dt) {
      S.t += dt; S.scat = Math.max(0, S.scat - dt * 1.2); S.n2 += (S.night - S.n2) * Math.min(1, dt * (RM ? 20 : 1.6));
      if (S.drag && S.scat < .1) S.calm = Math.min(1, S.calm + dt * (RM ? 9 : .32)); else S.calm = Math.max(0, S.calm - dt * (S.drag ? .8 : .22));
    },
    down: function (S, u, d) { if (d === 2) return false; S.drag = true; S.lx = u.x; S.ly = u.y; S.px = u.x; S.py = u.y; S.lt = performance.now(); return true; },
    move: function (S, u) { if (!S.drag) return; var now = performance.now(), dt = Math.max(.001, (now - S.lt) / 1000), v = Math.hypot(u.x - S.lx, u.y - S.ly) / dt; if (v > 140) { S.scat = 1; S.calm = Math.max(0, S.calm - .12); } S.lx = u.x; S.ly = u.y; S.px = u.x; S.py = u.y; S.lt = now; },
    up: function (S) { S.drag = false; },
    tap: function (S, d) { if (d === 2) S.night = S.night ? 0 : 1; },
    key: function (S, d) { if (d === 2) return this.tap(S, d); S.calm = S.calm > .5 ? 0 : 1; },
    draw: function (g, c, S, d, k, glow, toS) {
      var U = CW / c.w, cm = S.calm;
      if (S.n2 > .02) { g.fillStyle = "rgba(18,26,70," + (.42 * S.n2) + ")"; g.fillRect(0, 0, CW, CHS); }
      if (cm > .02) {
        g.globalCompositeOperation = "lighter";
        UN.seed.forEach(function (sd, i) { var bx = 20 + sd[0] * 470, by = 60 + sd[1] * 330, ph = (S.t * (4 + sd[2] * 7) + sd[2] * 140) % 150, x = bx + Math.sin(S.t * .6 + i) * 10, y = by - ph * .5 + 30; if (i % 3 === 0) { x = 120 + sd[0] * 260; y = 360 - ph * .7 + 10 * Math.sin(S.t + i); }
          var fade = Math.sin(Math.PI * ph / 150), dx = x - S.px, dy = y - S.py, dd = Math.hypot(dx, dy) + 1, push = S.scat > 0 ? S.scat * 60 / dd * 6 : 0; x += dx / dd * push; y += dy / dd * push;
          var q = toS(x, y); glow(q.x, q.y, (4 + sd[2] * 6) * U, cm * fade * (.5 + .4 * sd[2]), "255,226,140"); });
        var m = toS(UN.me[0], UN.me[1] - 30); glow(m.x, m.y, 110 * U, .22 * cm, "255,230,160"); g.globalCompositeOperation = "source-over";
      }
    }
  };
})();




/* PsyDev, part 13: the dignity deck as real cards (slide the line, turn the card), the cast of roles
   (stage pages and the Practice stage), and the shared Try-card data. Memory only; saving goes through the UI's data-act handlers. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, RM = H.RM();
  var ORDER = ["early", "diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"];
  function ctx() { return V.ctx ? V.ctx() : null; }
  function CC() { var c = ctx(); return c && c.C ? c.C : {}; }
  function md(x) { return H.plain(x); }
  function sname(id) { var s = H.stage(id); return s ? H.txt(s.name) : id; }
  var DGID = ["identity", "inclusion", "safety", "acknowledgment", "recognition", "fairness", "benefit", "understanding", "independence", "accountability"];
  var DGRX = [/identity/i, /inclusion/i, /safety/i, /acknowledg/i, /recognition/i, /fairness/i, /benefit/i, /understanding/i, /independence/i, /accountability/i];
  function elN(name) { var n = H.txt(name); for (var i = 0; i < DGRX.length; i++) if (DGRX[i].test(n)) return i + 1; return 0; }
  function tryCard(sid, n) { var T = CC().tryCards || {}; return (T[sid] || {})[String(n)] || null; }
  function rows(sid) { var s = H.stage(sid), D = s && s.deeper, t = D && (D.dignity || []).filter(function (b) { return b.t === "table"; })[0]; return t ? t.rows : []; }
  V.cast = { order: ORDER, tryCard: tryCard, rows: rows, elN: elN, name: sname };

  /* ---------- the deck: slide the line, turn the card ---------- */
  function cardHTMLd(sid, r, label) {
    var n = elN(r[0]), tc = tryCard(sid, n) || {};
        var front = '<div class="dk-face dk-f1">' + (n ? '<div class="dk-pic" data-v="0"><img class="dk-img" src="img/dh/' + e(sid) + "-" + n + '.webp" alt="" loading="lazy" decoding="async" draggable="false"><span class="dk-veil" aria-hidden="true"></span>' +
          '<span class="dk-line" role="slider" tabindex="0" aria-label="How far it slips" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="Honored"><span class="dk-grip" aria-hidden="true"></span></span></div>' : "") +
          (label ? '<p class="dk-k">' + label + '</p>' : '') + '<h3 class="dk-h">' + md(r[0]) + '</h3><ol class="dk-steps"><li class="on"><span class="tc-k">Honors it when</span>' + md(r[1]) + '</li><li class="dk-miss" hidden><span class="tc-k">Misses it when</span>' + md(r[2]) + "</li></ol>" +
          '<p class="dk-hint">Drag the line across the painting to see how it slips.</p><button type="button" class="dk-turn" data-to="1">Turn the card: what to try <span aria-hidden="true">→</span></button></div>';
        var back = '<div class="dk-face dk-f2" aria-hidden="true">' + (n ? '<img class="dk-timg" src="img/dt/' + e(sid) + "-" + n + '.webp" alt="" loading="lazy" decoding="async">' : "") +
          '<p class="dk-k">Try' + (tc.name ? "" : "") + '</p><h3 class="dk-h">' + e(tc.name || H.txt(r[0])) + '</h3><p class="dk-try">' + md(r[3]) + "</p>" + (tc.notice ? '<p class="dk-notice">' + e(tc.notice) + "</p>" : "") +
          '<button type="button" class="dk-turn" data-to="0"><span aria-hidden="true">←</span> Turn it back</button></div>';
    return '<article class="dk-card" aria-label="' + e(H.txt(r[0])) + '"><div class="dk-flip">' + front + back + "</div></article>";
  }
  function mountCard(c, st) {
    var pic = c.querySelector(".dk-pic"), line = c.querySelector(".dk-line"), miss = c.querySelector(".dk-miss"), flip = c.querySelector(".dk-flip"); if (!flip) return;
    var f1 = c.querySelector(".dk-f1"), f2 = c.querySelector(".dk-f2");
    function setV(v) {
      st.v = Math.max(0, Math.min(1, v)); if (!pic) return;
      pic.style.setProperty("--p", (0.5 + 0.5 * st.v).toFixed(4)); pic.setAttribute("data-v", st.v > 0.55 ? "1" : "0");
      var on = st.v > 0.55; miss.hidden = !on; line.setAttribute("aria-valuenow", String(Math.round(st.v * 100))); line.setAttribute("aria-valuetext", on ? "Missed: the shadow is showing" : "Honored");
    }
    function setBack(b) { st.back = b ? 1 : 0; c.classList.toggle("turned", !!b); f1.setAttribute("aria-hidden", String(!!b)); f2.setAttribute("aria-hidden", String(!b)); f1.inert = !!b; f2.inert = !b; }
    c.querySelectorAll(".dk-turn").forEach(function (b) { b.addEventListener("click", function () { setBack(b.getAttribute("data-to") === "1"); var t = (b.getAttribute("data-to") === "1" ? f2 : f1).querySelector(".dk-turn"); if (t) setTimeout(function () { try { t.focus({ preventScroll: true }); } catch (x) {} }, RM ? 0 : 420); }); });
    if (pic) {
      var drag = false;
      function fromX(cx) { var r = pic.getBoundingClientRect(); setV(((cx - r.left) / r.width - 0.5) / 0.5); }
      pic.addEventListener("pointerdown", function (ev) { drag = true; try { pic.setPointerCapture(ev.pointerId); } catch (x) {} fromX(ev.clientX); pic.classList.add("dragging"); });
      pic.addEventListener("pointermove", function (ev) { if (drag) fromX(ev.clientX); });
      function end() { drag = false; pic.classList.remove("dragging"); }
      pic.addEventListener("pointerup", end); pic.addEventListener("pointercancel", end);
      line.addEventListener("keydown", function (ev) { var k = { ArrowRight: .1, ArrowUp: .1, ArrowLeft: -.1, ArrowDown: -.1 }[ev.key]; if (ev.key === "Home") k = -1; if (ev.key === "End") k = 1; if (k) { ev.preventDefault(); ev.stopPropagation(); setV(st.v + k); } });
    }
    setV(st.v); setBack(st.back);
  }
  V.deckCard = cardHTMLd; V.mountCard = mountCard;
  var DK = {};
  R.deck = {
    html: function (sid) {
      var s = H.stage(sid), D = s && s.deeper, rs = rows(sid); if (!rs.length) return "";
      var cards = rs.map(function (r) { return cardHTMLd(sid, r); });
      var X = D.experiment;
      if (X && X.length) {
        var tb = X.filter(function (b) { return b.t === "table"; })[0], ps = X.filter(function (b) { return b.t === "p"; });
        cards.push('<article class="dk-card dk-test" aria-label="Test it this week"><img class="dk-seal" src="img/dg/' + e(sid) + '-icon.webp" alt="" loading="lazy" decoding="async"><h3 class="dk-h">Test it this week</h3>' + (ps[0] ? "<p>" + md(ps[0].x) + "</p>" : "") +
          (tb ? '<dl class="dk-map">' + tb.rows.map(function (r) { return "<dt>" + md(r[0]) + "</dt><dd>" + md(r[1]) + "</dd>"; }).join("") + "</dl>" : "") + (ps[1] ? "<p>" + md(ps[1].x) + "</p>" : "") + "</article>");
      }
      cards.unshift('<article class="dk-card dk-back" aria-label="The ' + e(s.name) + ' deck"><button type="button" class="dk-open"><img class="dk-img" src="img/dg/' + e(sid) + '-back.webp" alt="" decoding="async"><span class="dk-ol">Ten ways dignity is honored, and missed, from here. Each card turns over to a practice. <b>Open the deck →</b></span></button></article>');
      return '<div class="dk" data-vz="deck" data-arg="' + e(sid) + '"><div class="dk-strip" tabindex="0" aria-label="Dignity elements, one card at a time. Swipe below the painting or use the arrows.">' + cards.join("") + '</div><div class="dk-nav"><button type="button" class="dk-arr" data-d="-1" aria-label="Previous card">←</button><div class="dk-dots" aria-hidden="true">' +
        cards.map(function (_, i) { return "<span" + (i ? "" : ' class="on"') + "></span>"; }).join("") + '</div><button type="button" class="dk-arr" data-d="1" aria-label="Next card">→</button></div></div>';
    },
    mount: function (el, sid) {
      var strip = el.querySelector(".dk-strip"), cards = el.querySelectorAll(".dk-card"), dots = el.querySelectorAll(".dk-dots span"), m = DK[sid] || (DK[sid] = { i: 0, st: {} });
      function go(i, smooth) { i = Math.max(0, Math.min(cards.length - 1, i)); strip.scrollTo({ left: cards[i].offsetLeft - strip.offsetLeft, behavior: smooth && !RM ? "smooth" : "auto" }); }
      function mark() { var x = strip.scrollLeft, best = 0, bd = 1e9; cards.forEach(function (c, i) { var d = Math.abs(c.offsetLeft - strip.offsetLeft - x); if (d < bd) { bd = d; best = i; } }); m.i = best; dots.forEach(function (d, i) { d.className = i === best ? "on" : ""; }); }
      var tm; strip.addEventListener("scroll", function () { clearTimeout(tm); tm = setTimeout(mark, 60); });
      el.querySelectorAll(".dk-arr").forEach(function (b) { b.addEventListener("click", function () { go(m.i + +b.getAttribute("data-d"), true); }); });
      strip.addEventListener("keydown", function (ev) { if (ev.target.classList && ev.target.classList.contains("dk-line")) return; var k = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (k) { ev.preventDefault(); go(m.i + k, true); } });
      cards.forEach(function (c, ci) {
        var op = c.querySelector(".dk-open"); if (op) op.addEventListener("click", function () { go(1, true); });
        if (!c.querySelector(".dk-flip")) return; mountCard(c, m.st[ci] || (m.st[ci] = { v: 0, back: 0 }));
      });
      requestAnimationFrame(function () { go(m.i, false); mark(); });
    }
  };

  /* ---------- meet the role (stage pages) ---------- */
  function overlay(sid) {
    var s = H.stage(sid); if (!s) return;
    var old = document.getElementById("cast-dlg"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "cast-dlg"; d.className = "cast-dlg"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "The " + sname(sid) + ", as a role");
    d.innerHTML = '<div class="cast-in"><img src="img/cast/' + e(sid) + '-print.webp" alt="The ' + e(sname(sid)) + ' drawn as a figure in an old woodblock print."><p class="cast-k">A role, not a person</p><h2>The ' + e(sname(sid)) + "</h2><p>" + md(s.glance && s.glance.core || "") + '</p><button type="button" class="ui-primary cast-x">Close</button></div>';
    var back = document.activeElement; document.body.appendChild(d);
    function close() { d.remove(); if (back && back.focus) try { back.focus(); } catch (x) {} document.removeEventListener("keydown", esc); }
    function esc(ev) { if (ev.key === "Escape") close(); if (ev.key === "Tab") { ev.preventDefault(); d.querySelector(".cast-x").focus(); } }
    d.addEventListener("click", function (ev) { if (ev.target === d || ev.target.closest(".cast-x")) close(); });
    document.addEventListener("keydown", esc); d.querySelector(".cast-x").focus();
  }
  document.addEventListener("click", function (ev) { var t = ev.target.closest && ev.target.closest("[data-cast]"); if (t) overlay(t.getAttribute("data-cast")); });

  /* ---------- Practice: who's on stage? ---------- */
  var OS = { s: null, n: 0, keep: false, seen: [] };
  function draw(sid) { var pool = []; for (var i = 1; i <= 10; i++) if (OS.seen.indexOf(i) < 0 && tryCard(sid, i)) pool.push(i); if (!pool.length) { OS.seen = []; return draw(sid); } var n = pool[Math.floor(Math.random() * pool.length)]; OS.seen.push(n); return n; }
  function cardHTML(sid, n) {
    var tc = tryCard(sid, n) || {}, r = rows(sid)[n - 1] || [];
    return '<article class="os-card" aria-live="polite"><img src="img/dt/' + e(sid) + "-" + n + '.webp" alt="" decoding="async" draggable="false"><div class="os-ct"><p class="dk-k">' + e(H.txt(r[0] || "")) + '</p><h3>' + e(tc.name || "") + "</h3><p>" + md(r[3] || tc.text || "") + "</p>" + (tc.notice ? '<p class="dk-notice">' + e(tc.notice) + "</p>" : "") + "</div></article>";
  }
  R.onstage = {
    html: function () {
      var figs = ORDER.map(function (id) { return '<button type="button" class="os-role" data-s="' + id + '" aria-pressed="' + (OS.s === id) + '"><img src="img/cast/' + id + '.webp" alt="" decoding="async" draggable="false"><span>' + e(sname(id)) + "</span></button>"; }).join("");
      return '<figure class="vz os" data-vz="onstage"><div class="os-stage"><span class="os-curtain" aria-hidden="true"></span><div class="os-row" role="group" aria-label="Eight roles. Tap the one that is running you right now.">' + figs + '</div><span class="os-floor" aria-hidden="true"></span></div>' +
        '<figcaption class="vz-cap"><strong>Who’s on stage right now?</strong> Tap the role that’s running you. Naming it is how you start to see it, instead of seeing through it.</figcaption><div class="os-pick" hidden></div></figure>';
    },
    mount: function (f) {
      var pick = f.querySelector(".os-pick"), row = f.querySelector(".os-row");
      function paint() {
        f.querySelectorAll(".os-role").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-s") === OS.s)); });
        f.classList.toggle("has", !!OS.s);
        if (!OS.s) { pick.hidden = true; pick.innerHTML = ""; return; }
        var sid = OS.s; pick.hidden = false;
        pick.innerHTML = '<p class="os-on">The <b>' + e(sname(sid)) + "</b> is on stage. Here is one of its cards.</p>" + '<div class="os-deck"><span class="os-under" aria-hidden="true"></span><span class="os-under u2" aria-hidden="true"></span>' + cardHTML(sid, OS.n) + "</div>" +
          '<div class="ui-row os-acts"><button type="button" class="os-next">Draw another</button><button type="button" class="ui-primary os-keep"' + (OS.keep ? " hidden" : "") + ">Keep this card for the week</button><button type=\"button\" class=\"ui-link os-clear\">Someone else is on stage</button></div>" +
          (OS.keep ? '<div class="os-save"><label for="os-note">A line about this moment (optional)</label><textarea id="os-note" rows="2"></textarea><div class="ui-row"><button type="button" class="ui-primary" data-act="saveRole" data-s="' + e(sid) + '" data-n="' + OS.n + '">Save to my notebook</button></div></div>' : "");
        var card = pick.querySelector(".os-card"); swipe(card);
        pick.querySelector(".os-next").addEventListener("click", function () { next(1); });
        var k = pick.querySelector(".os-keep"); if (k) k.addEventListener("click", function () { OS.keep = true; paint(); var t = document.getElementById("os-note"); if (t) t.focus(); });
        pick.querySelector(".os-clear").addEventListener("click", function () { OS.s = null; OS.keep = false; paint(); var b = row.querySelector(".os-role"); if (b) b.focus(); });
      }
      function next(dir) {
        var card = pick.querySelector(".os-card");
        function swap() { OS.n = draw(OS.s); OS.keep = false; paint(); }
        if (RM || !card) return swap();
        card.style.transition = "transform .32s ease-in, opacity .32s"; card.style.transform = "translateX(" + (dir * 120) + "%) rotate(" + (dir * 12) + "deg)"; card.style.opacity = "0"; setTimeout(swap, 300);
      }
      function swipe(card) {
        if (!card || RM) return; var x0 = 0, dx = 0, on = false;
        card.addEventListener("pointerdown", function (ev) { on = true; x0 = ev.clientX; dx = 0; card.style.transition = "none"; try { card.setPointerCapture(ev.pointerId); } catch (x) {} });
        card.addEventListener("pointermove", function (ev) { if (!on) return; dx = ev.clientX - x0; card.style.transform = "translateX(" + dx + "px) rotate(" + (dx / 30).toFixed(2) + "deg)"; });
        function up() { if (!on) return; on = false; if (Math.abs(dx) > card.offsetWidth * 0.22) next(dx > 0 ? 1 : -1); else { card.style.transition = "transform .3s cubic-bezier(.2,1.4,.4,1)"; card.style.transform = ""; } }
        card.addEventListener("pointerup", up); card.addEventListener("pointercancel", up);
      }
      f.querySelectorAll(".os-role").forEach(function (b) {
        b.addEventListener("click", function () { var id = b.getAttribute("data-s"); if (OS.s === id) { OS.s = null; } else { OS.s = id; OS.seen = []; OS.n = draw(id); } OS.keep = false; paint(); if (OS.s) setTimeout(function () { try { pick.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "nearest" }); } catch (x) {} }, 40); });
      });
      paint();
    }
  };
  R.wx = { html: function () { return ""; }, mount: function (el) { requestAnimationFrame(function () { el.scrollLeft = el.scrollWidth; }); } };
  var oldHero = R.__hero;
  R.__hero = function (kind, id) { if (kind === "practice") return V.html("onstage", ""); return oldHero(kind, id); };
})();


/* PsyDev, part 14: one dignity element through eight roles (the dignity page). Reuses the deck cards from part 13. Memory only. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, RM = H.RM();
  var ORDER = ["early", "diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"];
  var DR = {};
  R.dgroles = {
    html: function (arg) {
      var p = String(arg || "").split(":"), el = p[0], focus = p[1] || "", n = 0;
      var DG = (V.ctx && V.ctx() && V.ctx().C.dignity) || [];
      DG.forEach(function (d, i) { if (d.id === el) n = i + 1; }); if (!n) return "";
      var ids = ORDER.slice(); if (focus && ids.indexOf(focus) > -1) { ids.splice(ids.indexOf(focus), 1); ids.unshift(focus); }
      var cards = ids.map(function (sid) {
        var r = (V.cast.rows(sid) || [])[n - 1]; if (!r) return "";
        return V.deckCard(sid, r, "The " + e(V.cast.name(sid)) + (sid === focus ? " · your focus stage" : "")).replace('<article class="dk-card"', '<article class="dk-card' + (sid === focus ? " dr-focus" : "") + '" data-s="' + sid + '"');
      }).join("");
      return '<div class="dk dr" data-vz="dgroles" data-arg="' + e(arg) + '"><div class="dk-strip" tabindex="0" aria-label="This element through eight roles. Swipe below the painting or use the arrows.">' + cards + '</div><div class="dk-nav"><button type="button" class="dk-arr" data-d="-1" aria-label="Previous role">←</button><div class="dk-dots" aria-hidden="true">' +
        ids.map(function (_, i) { return "<span" + (i ? "" : ' class="on"') + "></span>"; }).join("") + '</div><button type="button" class="dk-arr" data-d="1" aria-label="Next role">→</button></div></div>';
    },
    mount: function (el, arg) {
      var strip = el.querySelector(".dk-strip"), cards = el.querySelectorAll(".dk-card"), dots = el.querySelectorAll(".dk-dots span"), m = DR[arg] || (DR[arg] = { i: 0, st: {} });
      function go(i, smooth) { i = Math.max(0, Math.min(cards.length - 1, i)); strip.scrollTo({ left: cards[i].offsetLeft - strip.offsetLeft, behavior: smooth && !RM ? "smooth" : "auto" }); }
      function mark() { var x = strip.scrollLeft, best = 0, bd = 1e9; cards.forEach(function (c, i) { var d = Math.abs(c.offsetLeft - strip.offsetLeft - x); if (d < bd) { bd = d; best = i; } }); m.i = best; dots.forEach(function (d, i) { d.className = i === best ? "on" : ""; }); }
      var tm; strip.addEventListener("scroll", function () { clearTimeout(tm); tm = setTimeout(mark, 60); });
      el.querySelectorAll(".dk-arr").forEach(function (b) { b.addEventListener("click", function () { go(m.i + +b.getAttribute("data-d"), true); }); });
      strip.addEventListener("keydown", function (ev) { if (ev.target.classList && ev.target.classList.contains("dk-line")) return; var k = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (k) { ev.preventDefault(); go(m.i + k, true); } });
      cards.forEach(function (c, ci) { V.mountCard(c, m.st[ci] || (m.st[ci] = { v: 0, back: 0 })); });
      requestAnimationFrame(function () { go(m.i, false); mark(); });
    }
  };
})();


/* PsyDev, part 16: "The swing" — Deck B transitions as lived. Pulled back · Leaving · Opening.
   Studio primitives: Drag the boundary (3 snapped zones) + A lean, not a box (the figure leans while dragged),
   Recall, then lift (early signs), Drag the boundary with 2 zones (leaving badly / well). Memory only; nothing saved. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, RM = H.RM();
  var ORDER = ["early", "diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"];
  var POS = [1 / 6, 1 / 2, 5 / 6], ZN = ["Pulled back", "Leaving", "Opening"];
  var MEM = {};
  function T(sid) { var X = V.ctx && V.ctx(); return X && X.C && X.C.transitions ? X.C.transitions[sid] : null; }
  function nm(sid) { return V.cast.name(sid); }
  function synth() { return '<p class="swg-syn">The deck marks these as its own synthesis. <span class="tg tg-i">Interpretation</span></p>'; }
  function lists(a, la, b, lb) {
    return '<div class="swg-two"><div><p class="swg-lh">' + la + "</p><ul>" + a.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + '</ul></div><div><p class="swg-lh">' + lb + "</p><ul>" + b.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ul></div></div>";
  }
  R.swing = {
    html: function (sid) {
      var D = T(sid); if (!D) return "";
      var nx = ORDER[ORDER.indexOf(sid) + 1], me = nm(sid);
      var left = '<p class="swg-ph">' + e(D.pull) + '</p><p class="swg-hint">What would you notice first? Guess, then lift the card.</p><div class="swg-cds">' +
        D.conditions.map(function (c, i) { return '<div class="swg-cd"><p class="swg-ct">' + e(c[0]) + '</p><button type="button" class="swg-lift" data-i="' + i + '" aria-expanded="false"><span class="swg-cover">Lift to see the early sign</span><span class="swg-ans"><small>Early sign</small>' + e(c[2]) + '<small>What it reactivates</small><em>' + e(c[1]) + "</em></span></button></div>"; }).join("") +
        '</div><button type="button" class="ui-link swg-all">Lift them all</button>' + (D.conditionsSynth ? synth() : "");
      var lh = D.leavingHead || ["Leaving badly", "Leaving well"];
      var mid = '<p class="swg-ph">' + e(D.leavingTitle || "Leaving badly, leaving well") + '</p><div class="swg-bw"><span class="swg-bl">' + e(lh[0]) + '</span><input type="range" class="swg-r" min="0" max="100" value="0" aria-label="' + e(lh[0]) + " to " + e(lh[1]) + '" aria-valuetext="' + e(lh[0]) + '"><span class="swg-wl">' + e(lh[1]) + '</span></div><div class="swg-rows">' +
        D.leaving.map(function (r) { return '<div class="swg-row"><p class="swg-k">' + e(r[0]) + '</p><div class="swg-st"><p class="swg-b">' + e(r[1]) + '</p><p class="swg-w" aria-hidden="true">' + e(r[2]) + "</p></div></div>"; }).join("") + "</div>";
      var rt;
      if (D.opening) rt = '<p class="swg-ph">What the opening toward the ' + e(nm(nx)) + " feels like" + (D.opening.at ? ' <span class="swg-at">' + e(D.opening.at) + "</span>" : "") + "</p>" + lists(D.opening.signs, "Signs", D.opening.helps, "What helps") + (D.opening.synth ? synth() : "");
      else if (D.beyond) rt = '<p class="swg-ph">No stage ahead: what “more” looks like</p>' + lists(D.beyond.sources, "Sources say", D.beyond.helps, "What helps, without aiming");
      else rt = "";
      var zones = [left, mid, rt];
      return '<div class="swg" data-vz="swing" data-arg="' + e(sid) + '">' +
        '<blockquote class="swg-q"><p>' + e(D.head) + "</p><small>" + e(D.sub) + "</small></blockquote>" +
        '<div class="swg-track" role="slider" tabindex="0" aria-label="Where to look: pulled back, leaving, or the opening" aria-valuemin="0" aria-valuemax="2" aria-valuenow="1" aria-valuetext="Leaving">' +
        '<span class="swg-line" aria-hidden="true"></span>' + POS.map(function (p, i) { return '<span class="swg-dot" style="left:' + (p * 100) + '%" aria-hidden="true"></span>'; }).join("") +
        '<span class="swg-home" style="left:50%" aria-hidden="true"></span><img class="swg-fig" src="img/cast/' + e(sid) + '.webp" alt="" draggable="false" decoding="async"></div>' +
        '<div class="swg-tabs" role="tablist">' + ZN.map(function (z, i) { var lab = i === 0 ? "◀ Pulled back" : i === 1 ? (D.leavingTitle ? "Coming back" : "Leaving") : (nx ? "Opening ▶" : "No stage ahead ▶"); return '<button type="button" role="tab" class="swg-tab" data-z="' + i + '" aria-selected="' + (i === 1) + '">' + e(lab) + "</button>"; }).join("") + "</div>" +
        zones.map(function (z, i) { return '<div class="swg-p" role="tabpanel" data-z="' + i + '"' + (i === 1 ? "" : " hidden") + ">" + z + "</div>"; }).join("") +
        '<p class="swg-foot">Drag the figure, or tap a label. The dashed ring is home: the stage itself. From your ' + e(me) + " deck B, Transitions as lived.</p></div>";
    },
    mount: function (el, sid) {
      var m = MEM[sid] || (MEM[sid] = { z: 1, lift: {}, t: 0 });
      var tr = el.querySelector(".swg-track"), fig = el.querySelector(".swg-fig"), tabs = el.querySelectorAll(".swg-tab"), ps = el.querySelectorAll(".swg-p");
      var x = POS[m.z], drag = false, start = 0, sx = 0;
      function place(f, lean, anim) {
        fig.style.transition = anim && !RM ? "left .28s cubic-bezier(.3,1.4,.5,1), transform .4s cubic-bezier(.3,1.6,.5,1)" : "none";
        fig.style.left = (f * 100) + "%"; fig.style.transform = "translate(-50%,0) rotate(" + (RM ? 0 : lean) + "deg)";
      }
      function zoneOf(f) { return f < 1 / 3 ? 0 : f > 2 / 3 ? 2 : 1; }
      function show(z, focusTab) {
        if (z === m.z && ps[z] && !ps[z].hidden) { return; }
        m.z = z; tabs.forEach(function (t, i) { t.setAttribute("aria-selected", String(i === z)); });
        ps.forEach(function (p, i) { p.hidden = i !== z; if (i === z && !RM) { p.classList.remove("swg-in"); void p.offsetWidth; p.classList.add("swg-in"); } });
        tr.setAttribute("aria-valuenow", String(z)); tr.setAttribute("aria-valuetext", ZN[z]);
        el.classList.toggle("swg-z0", z === 0); el.classList.toggle("swg-z2", z === 2);
        if (focusTab) tabs[z].focus();
      }
      function settle(z) { x = POS[z]; place(x, 0, true); show(z); }
      tabs.forEach(function (t, i) { t.addEventListener("click", function () { settle(i); }); });
      tr.addEventListener("keydown", function (ev) { var k = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (k) { ev.preventDefault(); settle(Math.max(0, Math.min(2, m.z + k))); } });
      tr.addEventListener("pointerdown", function (ev) {
        drag = true; tr.setPointerCapture(ev.pointerId); var r = tr.getBoundingClientRect(); start = ev.clientX; sx = x;
        if (ev.target !== fig) { sx = Math.max(0.04, Math.min(0.96, (ev.clientX - r.left) / r.width)); start = ev.clientX; }
        el.classList.add("swg-drag");
      });
      tr.addEventListener("pointermove", function (ev) {
        if (!drag) return; var r = tr.getBoundingClientRect();
        x = Math.max(0.04, Math.min(0.96, sx + (ev.clientX - start) / r.width));
        place(x, (x - 0.5) * 22, false); show(zoneOf(x));
      });
      function up() { if (!drag) return; drag = false; el.classList.remove("swg-drag"); settle(zoneOf(x)); }
      tr.addEventListener("pointerup", up); tr.addEventListener("pointercancel", up);
      // recall, then lift
      var lifts = el.querySelectorAll(".swg-lift");
      function lift(b, on) { b.classList.toggle("on", on); b.setAttribute("aria-expanded", String(on)); m.lift[b.getAttribute("data-i")] = on; }
      lifts.forEach(function (b) { b.addEventListener("click", function () { lift(b, !b.classList.contains("on")); }); if (m.lift[b.getAttribute("data-i")]) lift(b, true); });
      var all = el.querySelector(".swg-all"); if (all) all.addEventListener("click", function () { lifts.forEach(function (b) { lift(b, true); }); });
      // leaving badly / well: one slider turns every row
      var rg = el.querySelector(".swg-r"), lh = [el.querySelector(".swg-bl").textContent, el.querySelector(".swg-wl").textContent];
      function bw(v) {
        var t = v / 100; el.style.setProperty("--sw-t", t.toFixed(3)); rg.value = v; m.t = v;
        rg.setAttribute("aria-valuetext", t < 0.5 ? lh[0] : lh[1]);
        el.querySelectorAll(".swg-b").forEach(function (p) { p.setAttribute("aria-hidden", String(t >= 0.5)); });
        el.querySelectorAll(".swg-w").forEach(function (p) { p.setAttribute("aria-hidden", String(t < 0.5)); });
        el.querySelector(".swg-bl").classList.toggle("on", t < 0.5); el.querySelector(".swg-wl").classList.toggle("on", t >= 0.5);
      }
      rg.addEventListener("input", function () { bw(+rg.value); });
      rg.addEventListener("change", function () { var target = +rg.value < 50 ? 0 : 100; if (RM) return bw(target); var from = +rg.value, t0 = performance.now(); (function step(n) { var k = Math.min(1, (n - t0) / 220); bw(from + (target - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0); });
      el.querySelector(".swg-bl").addEventListener("click", function () { bw(0); });
      el.querySelector(".swg-wl").addEventListener("click", function () { bw(100); });
      bw(m.t || 0);
      place(x, 0, false); ps.forEach(function (p, i) { p.hidden = i !== m.z; }); tabs.forEach(function (t, i) { t.setAttribute("aria-selected", String(i === m.z)); });
      el.classList.toggle("swg-z0", m.z === 0); el.classList.toggle("swg-z2", m.z === 2);
    }
  };
})();


/* PsyDev, part 19: ACT pivots (Hayes). One drawing per pivot, plus the three-pillar hero.
   Studio primitives: depth-zoom (defusion), still-open (self), elastic-rival (acceptance), pointer-glow (presence),
   wheel as a compass on the dignity ring (values), groove as stepping stones (action). Memory only; nothing saved here. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, RM = H.RM();
  var MEM = {};
  function X() { return V.ctx ? V.ctx() : null; }
  function dr(k) { var x = X(); return x && x.draft ? x.draft(k) : ""; }
  function pt(svg, ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; var m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
  function person(x, y, s, cls, lean) {
    lean = lean || 0; var hx = x + lean * 6 * s;
    return '<g class="' + (cls || "pz-p") + '"><circle cx="' + hx + '" cy="' + (y - 34 * s) + '" r="' + 6.5 * s + '"/><path d="M' + hx + " " + (y - 27 * s) + " L" + x + " " + (y - 8 * s) + " M" + x + " " + (y - 8 * s) + " L" + (x - 6 * s) + " " + y + " M" + x + " " + (y - 8 * s) + " L" + (x + 6 * s) + " " + y + " M" + (hx - 0.5 * s) + " " + (y - 22 * s) + " L" + (hx - 9 * s) + " " + (y - 13 * s) + " M" + (hx - 0.5 * s) + " " + (y - 22 * s) + " L" + (hx + 9 * s) + " " + (y - 13 * s) + '"/></g>';
  }
  function wrap(t, n) { var w = String(t).split(/\s+/), L = [], c = ""; w.forEach(function (x) { if ((c + " " + x).trim().length > n && c) { L.push(c); c = x; } else c = (c + " " + x).trim(); }); if (c) L.push(c); return L.slice(0, 4); }
  function low(t) { t = String(t || "").trim(); return t.charAt(0).toLowerCase() + t.slice(1); }
  function fig(id, arg, svg, cap, ctl, label, vb) {
    return '<figure class="vz pvz pvz-' + id + '" data-vz="pivot" data-arg="' + e(arg) + '"><svg viewBox="' + (vb || "0 0 360 230") + '" class="vz-svg" role="img" aria-label="' + e(label) + '">' + svg + '</svg><figcaption class="pvz-cap" aria-live="polite">' + cap + "</figcaption>" + (ctl ? '<div class="pvz-ctl">' + ctl + "</div>" : "") + "</figure>";
  }

  /* ---------- 1 · Defusion: the camera pulls back from the screen to the projection booth ---------- */
  var DF_LV = [{ s: 1.85, cx: 104, cy: 84 }, { s: 1.22, cx: 150, cy: 105 }, { s: 1, cx: 180, cy: 115 }];
  function dfThought() { return String(dr("pThought") || "").trim() || "I always mess this up"; }
  function dfCap(lv) {
    var t = dfThought();
    return ["<b>" + e(t) + "</b><span>On the screen, the story is the world.</span>",
      "<b>I’m having the thought that " + e(low(t)) + "</b><span>Step back: there is a screen, and you are in a seat.</span>",
      "<b>I notice I’m having the thought that " + e(low(t)) + "</b><span>From the booth you can watch the mind write the lines. You don’t have to buy the ticket.</span>"][lv];
  }
  function defusionHTML(arg) {
    var L = wrap(dfThought(), 17), lv = MEM.df || 0, c = DF_LV[lv], tr = "translate(" + (180 - c.cx * c.s) + " " + (115 - c.cy * c.s) + ") scale(" + c.s + ")";
    var s = '<rect width="360" height="230" class="pz-dark"/><g class="df-w" style="transform:' + "translate(" + (180 - c.cx * c.s) + "px," + (115 - c.cy * c.s) + "px) scale(" + c.s + ')">' +
      '<rect x="8" y="12" width="344" height="210" rx="6" class="df-hall"/>' +
      '<g class="df-beam"><path d="M300 64 L196 30 L196 140 Z"/></g>' +
      '<rect x="20" y="26" width="176" height="116" rx="3" class="df-screen"/>' +
      '<path d="M28 132 C 60 90, 80 120, 110 70 S 170 100, 188 52" class="df-flame"/><path d="M30 110 C 70 70, 120 130, 186 80" class="df-flame f2"/>' +
      L.map(function (l, i) { return '<text x="108" y="' + (70 + i * 17 - (L.length - 1) * 8) + '" class="df-t" text-anchor="middle">' + e(l) + "</text>"; }).join("") +
      '<g class="df-seats">' + [0, 1, 2, 3].map(function (r) { var y = 168 + r * 13; return '<path d="M' + (40 + r * 8) + " " + y + " H" + (230 - r * 4) + '"/>'; }).join("") + "</g>" +
      person(92, 176, 0.62, "pz-p df-sit") + person(150, 189, 0.62, "pz-p df-sit") +
      '<rect x="282" y="42" width="62" height="58" rx="4" class="df-booth"/><circle cx="300" cy="64" r="4" class="df-lens"/>' + person(322, 92, 0.72, "pz-p df-writer") + '<rect x="304" y="80" width="16" height="9" rx="1.5" class="df-type"/>' +
      "</g>";
    return fig("defusion", arg, s, dfCap(lv), '<button type="button" class="pvz-b df-go">' + (lv < 2 ? "Step back" : "Back to the screen") + "</button>", "A cinema. Your thought fills the screen; stepping back shows the seats, then the projection booth where a writer types the story.");
  }
  function defusionMount(f) {
    var w = f.querySelector(".df-w"), cap = f.querySelector(".pvz-cap"), b = f.querySelector(".df-go");
    function set(lv) {
      MEM.df = lv; var c = DF_LV[lv];
      w.style.transform = "translate(" + (180 - c.cx * c.s) + "px," + (115 - c.cy * c.s) + "px) scale(" + c.s + ")";
      cap.innerHTML = dfCap(lv); b.textContent = lv < 2 ? "Step back" : "Back to the screen"; f.setAttribute("data-lv", lv);
    }
    f.setAttribute("data-lv", MEM.df || 0);
    b.addEventListener("click", function () { set(((MEM.df || 0) + 1) % 3); });
  }

  /* ---------- 2 · Self: the "I am" ribbons loosen when you stop defending ---------- */
  function selfHTML(arg) {
    var st = String(dr("pStory") || "").trim(), words = st ? [st, "I am broken", "I am smart"] : ["I am broken", "I am smart", "I am unlovable"];
    var s = '<rect width="360" height="230" class="pz-bg"/><ellipse cx="180" cy="206" rx="120" ry="10" class="pz-ground"/><circle cx="180" cy="104" r="62" class="sf-glow"/>' + person(180, 196, 2.3, "pz-p sf-fig") +
      '<defs>' + [0, 1, 2].map(function (i) { var y = 92 + i * 26; return '<path id="sfr' + i + '" d="M 116 ' + y + " A 64 15 0 1 0 244 " + y + " A 64 15 0 1 0 116 " + y + '"/>'; }).join("") + "</defs>" +
      [0, 1, 2].map(function (i) { return '<g class="sf-rb" data-i="' + i + '"><use href="#sfr' + i + '" class="sf-band"/><text class="sf-tx"><textPath href="#sfr' + i + '" startOffset="0">' + e((words[i] + " · ").repeat(3)) + "</textPath></text></g>"; }).join("");
    return fig("self", arg, s, "<b>Hold still.</b><span>The more you defend the story, the tighter it wraps.</span>", '<button type="button" class="pvz-b sf-go">Let the story loosen</button>', "A person wrapped in ribbons that say I am. When you hold still the ribbons loosen and fall to the ground; the person is unchanged.");
  }
  function selfMount(f) {
    var rb = f.querySelectorAll(".sf-rb"), tp = f.querySelectorAll("textPath"), cap = f.querySelector(".pvz-cap"), glow = f.querySelector(".sf-glow"), svg = f.querySelector("svg");
    var loose = 0, lastMove = performance.now(), off = 0, said = false;
    function draw() {
      rb.forEach(function (g, i) { g.style.transform = "translateY(" + (loose * (100 - i * 26)) + "px) scale(" + (1 + loose * 0.35) + "," + (1 - loose * 0.55) + ")"; g.style.opacity = 1 - loose * 0.55; });
      glow.style.opacity = 0.15 + loose * 0.7;
      if (loose > 0.95 && !said) { said = true; cap.innerHTML = "<b>The stories are still here, on the ground.</b><span>The one who noticed them never changed. You belong because you are human, not because the story is good.</span>"; }
      if (loose < 0.3 && said) { said = false; cap.innerHTML = "<b>Hold still.</b><span>The more you defend the story, the tighter it wraps.</span>"; }
    }
    svg.addEventListener("pointermove", function () { lastMove = performance.now(); loose = Math.max(0, loose - 0.06); });
    f.querySelector(".sf-go").addEventListener("click", function () { loose = loose > 0.5 ? 0 : 1; lastMove = loose ? 0 : performance.now(); draw(); });
    if (RM) { draw(); return; }
    H.addTick(function (t) {
      if (!f.isConnected) return;
      off = (off + (1 - loose) * 0.25) % 100; tp.forEach(function (x, i) { x.setAttribute("startOffset", ((off + i * 33) % 100) + "%"); });
      if (t - lastMove > 2500) loose = Math.min(1, loose + 0.012); draw();
    });
  }

  /* ---------- 3 · Acceptance: a tug-of-war you can't win; drop the rope ---------- */
  function acceptHTML(arg) {
    var s = '<rect width="360" height="230" class="pz-bg"/><path d="M0 196 H148 M212 196 H360" class="pz-ground-l"/><path d="M148 196 Q180 232 212 196" class="ac-gap"/>' +
      '<g class="ac-free"><path d="M120 150 C 190 120, 250 150, 360 96" class="ac-gold"/><path d="M120 162 C 200 140, 260 170, 360 128" class="ac-gold g2"/></g>' +
      '<g class="ac-me">' + person(84, 196, 1.75, "pz-p ac-pp", -1) + "</g>" +
      '<g class="ac-mon"><path d="M252 196 C 240 150, 250 104, 284 98 C 318 94, 338 130, 330 196 Z" class="ac-body"/><circle cx="278" cy="128" r="3.4" class="ac-eye"/><circle cx="300" cy="126" r="3.4" class="ac-eye"/><path d="M276 146 Q 290 152 304 145" class="ac-mouth"/></g>' +
      '<path class="ac-rope" d="M100 150 L252 150"/>';
    return fig("acceptance", arg, s, "<b>Pull, and it pulls harder.</b><span>Drag the rope toward you.</span>", '<button type="button" class="pvz-b ac-go">Drop the rope</button>', "A tug-of-war with an inky creature across a gap. Pulling makes it pull harder. Dropping the rope leaves the creature where it is and frees your hands for something else.");
  }
  function acceptMount(f) {
    var svg = f.querySelector("svg"), me = f.querySelector(".ac-me"), mon = f.querySelector(".ac-mon"), rope = f.querySelector(".ac-rope"), cap = f.querySelector(".pvz-cap"), b = f.querySelector(".ac-go"), free = f.querySelector(".ac-free");
    var pull = 0, drag = false, x0 = 0, dropped = !!MEM.acDrop, t0 = 0;
    function draw(t) {
      var slide = dropped ? 0 : pull * 26, wob = drag && !dropped ? Math.sin((t || 0) / 60) * 2 * pull : 0, lean = dropped ? 0 : pull;
      me.style.transform = "translateX(" + slide + "px) rotate(" + (-8 * lean) + "deg)"; me.style.transformOrigin = "84px 196px";
      mon.style.transform = dropped ? "translateY(6px) scale(1,.92)" : "translateX(" + (slide * 0.4) + "px) rotate(" + (6 * pull) + "deg)"; mon.style.transformOrigin = "292px 196px";
      var ax = 100 + slide, bx = 252 + slide * 0.4;
      rope.setAttribute("d", dropped ? "M118 196 Q 180 236 250 196" : "M" + ax + " " + (150 + wob) + " Q " + ((ax + bx) / 2) + " " + (150 + (1 - pull) * 10 + wob) + " " + bx + " " + (150 - wob));
      free.style.opacity = dropped ? 1 : 0; f.setAttribute("data-dropped", dropped ? 1 : 0);
    }
    function msg() {
      cap.innerHTML = dropped ? "<b>The creature is still there.</b><span>You stopped fighting it, and your hands are free for living. Acceptance is a choice, not resignation.</span>" : pull > 0.6 ? "<b>Every pull is matched, and a little more.</b><span>Letting go always eases it.</span>" : "<b>Pull, and it pulls harder.</b><span>Drag the rope toward you.</span>";
      b.textContent = dropped ? "Pick the rope up again" : "Drop the rope";
    }
    svg.addEventListener("pointerdown", function (ev) { if (dropped) return; drag = true; x0 = pt(svg, ev).x; try { svg.setPointerCapture(ev.pointerId); } catch (x) {} });
    svg.addEventListener("pointermove", function (ev) { if (!drag) return; var d = Math.max(0, x0 - pt(svg, ev).x); pull = Math.min(1, d / 90 * 1.15); draw(performance.now()); msg(); });
    function up() { drag = false; if (RM) { pull = 0; draw(); msg(); } }
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    b.addEventListener("click", function () { dropped = !dropped; MEM.acDrop = dropped; pull = 0; draw(); msg(); });
    draw(); msg();
    if (RM) return;
    H.addTick(function (t) { if (!f.isConnected) return; if (!drag && pull > 0) { pull = Math.max(0, pull - 0.02); msg(); } draw(t); });
  }

  /* ---------- 4 · Presence: rush and the beam narrows; hold still and the room opens ---------- */
  function presenceHTML(arg) {
    var room = '<rect x="0" y="0" width="360" height="230" class="pr-wall"/><path d="M0 190 H360" class="pz-ink"/>' +
      '<rect x="40" y="70" width="44" height="120" class="pr-door"/><path d="M84 70 L98 78 L98 196 L84 190" class="pr-door-o"/>' +
      '<rect x="120" y="44" width="66" height="54" class="pr-win"/><path d="M153 44 V98 M120 71 H186" class="pz-ink"/><circle cx="168" cy="84" r="8" class="pr-sun"/>' +
      '<rect x="196" y="150" width="96" height="6" class="pr-table"/><path d="M204 156 V190 M284 156 V190" class="pz-ink"/>' + person(214, 190, 1.05, "pz-p", 0.4) + person(278, 190, 1.05, "pz-p", -0.4) + '<circle cx="246" cy="144" r="5" class="pr-cup"/>' +
      '<rect x="306" y="66" width="38" height="124" class="pr-door"/><path d="M290 132 L306 122 L322 132 L314 156 L298 156 Z" class="pr-rock"/>';
    var s = '<defs><radialGradient id="prg"><stop offset="0" stop-color="#fff"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="prm"><rect width="360" height="230" fill="#000"/><ellipse class="pr-spot" cx="306" cy="140" rx="28" ry="30" fill="url(#prg)"/><path class="pr-cone" d="M28 118 L300 120 L300 160 Z" fill="#fff" opacity=".35"/></mask></defs>' +
      '<rect width="360" height="230" class="pz-night"/><g mask="url(#prm)">' + room + '</g><g class="pr-torch"><rect x="6" y="110" width="26" height="14" rx="3"/><rect x="30" y="108" width="6" height="18" rx="2"/></g>';
    return fig("presence", arg, s, "<b>A narrow beam on the threat.</b><span>Hold your finger still on the picture, or tap Widen.</span>", '<button type="button" class="pvz-b pr-go">Widen the beam</button>', "A dark room. A flashlight beam is fixed on a jagged rock. When you hold still, the beam widens to show the whole room: doors, a window at dawn, two people at a table.");
  }
  function presenceMount(f) {
    var svg = f.querySelector("svg"), sp = f.querySelector(".pr-spot"), cone = f.querySelector(".pr-cone"), cap = f.querySelector(".pvz-cap"), b = f.querySelector(".pr-go");
    var w = MEM.prW || 0, last = performance.now(), lp = null, target = null;
    function draw() {
      var cx = 306 + (190 - 306) * w, cy = 140 + (118 - 140) * w, rx = 28 + 220 * w, ry = 30 + 140 * w;
      sp.setAttribute("cx", cx); sp.setAttribute("cy", cy); sp.setAttribute("rx", rx); sp.setAttribute("ry", ry);
      cone.setAttribute("d", "M34 117 L" + (cx - rx * 0.2) + " " + (cy - ry * 0.9) + " L" + (cx - rx * 0.2) + " " + (cy + ry * 0.9) + " Z");
      f.setAttribute("data-w", w.toFixed(2)); MEM.prW = w;
      var open = w > 0.85;
      cap.innerHTML = open ? "<b>The same rock, inside the whole room.</b><span>Doors, a window, people. Widening the beam isn’t ignoring the threat; it’s seeing what else is here.</span>" : "<b>A narrow beam on the threat.</b><span>Hold your finger still on the picture, or tap Widen.</span>";
      b.textContent = open ? "Narrow it again" : "Widen the beam";
    }
    svg.addEventListener("pointermove", function (ev) { var p = { x: ev.clientX, y: ev.clientY, t: performance.now() }; if (lp) { var v = Math.hypot(p.x - lp.x, p.y - lp.y) / Math.max(1, p.t - lp.t) * 1000; if (v > 260) { w = Math.max(0, w - 0.08); target = null; last = p.t; } } lp = p; if (RM) draw(); });
    b.addEventListener("click", function () { target = w > 0.5 ? 0 : 1; if (RM) { w = target; target = null; draw(); } });
    draw();
    if (RM) return;
    H.addTick(function (t) {
      if (!f.isConnected) return;
      if (target != null) { w += (target - w) * 0.06; if (Math.abs(target - w) < 0.01) { w = target; target = null; last = t; } }
      else if (t - last > 2500 && w < 1) w = Math.min(1, w + 0.008);
      draw();
    });
  }

  /* ---------- 5 · Values: the dignity ring as a compass; you never arrive at West ---------- */
  var SHORT = { "Acceptance of Identity": "Identity", "Benefit of the Doubt": "Benefit of the doubt", "Acknowledgment": "Acknowledgment" };
  function valuesHTML(arg) {
    var D = X().C.dignity, inRun = /:/.test(arg), sel = (inRun ? dr("pValueEl") : MEM.vSel) || "", i = -1;
    D.forEach(function (d, k) { if (d.name === sel) i = k; });
    var s = '<rect x="-30" width="420" height="230" class="pz-bg"/><circle cx="180" cy="115" r="80" class="vl-ring"/><circle cx="180" cy="115" r="58" class="vl-ring in"/>' +
      D.map(function (d, k) { var a = (-90 + k * 36) * Math.PI / 180, x = 180 + 80 * Math.cos(a), y = 115 + 80 * Math.sin(a), lx = 180 + 100 * Math.cos(a), ly = 115 + 98 * Math.sin(a) + 4, an = Math.abs(Math.cos(a)) < 0.3 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
        return '<g class="vl-el" role="button" tabindex="0" aria-pressed="' + (k === i) + '" data-i="' + k + '"' + (inRun ? ' data-act="pickDraft" data-k="pValueEl" data-v="' + e(d.name) + '"' : "") + ' aria-label="' + e(d.name) + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="9"/><text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + an + '">' + e(SHORT[d.name] || d.name) + "</text></g>"; }).join("") +
      '<g class="vl-steps"></g><g class="vl-needle"><path d="M180 115 L180 52 L186 64 Z M180 115 L174 64 L180 52" class="vl-n"/><path d="M180 115 L176 140 L184 140 Z" class="vl-tail"/><circle cx="180" cy="115" r="6" class="vl-hub"/></g>';
    var cap = i > -1 ? "<b>Toward " + e(D[i].name) + ".</b><span>A direction, not a destination: you never arrive at West, and every step can head this way.</span>" : "<b>Pick a direction.</b><span>Tap one of the ten dignity elements.</span>";
    return fig("values", arg, s, cap, "", "A compass ringed by the ten dignity elements. Tapping one swings the needle toward it, and small steps keep heading that way without ever arriving.", "-30 0 420 230");
  }
  function valuesMount(f, arg) {
    var inRun = /:/.test(arg), D = X().C.dignity, nd = f.querySelector(".vl-needle"), steps = f.querySelector(".vl-steps"), sel = -1;
    f.querySelectorAll(".vl-el").forEach(function (g) {
      if (g.getAttribute("aria-pressed") === "true") sel = +g.getAttribute("data-i");
      if (inRun) return;
      function pick() { MEM.vSel = D[+g.getAttribute("data-i")].name; var n = document.createElement("div"); n.innerHTML = valuesHTML(arg); var nf = n.firstChild; f.replaceWith(nf); valuesMount(nf, arg); }
      g.addEventListener("click", pick); g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(); } });
    });
    if (inRun) f.querySelectorAll(".vl-el").forEach(function (g) { g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }); });
    var to = sel > -1 ? sel * 36 : 0, from = MEM.vAng == null ? to - 70 : MEM.vAng, ang = from, vel = 0;
    function setA(a) { nd.style.transform = "rotate(" + a + "deg)"; nd.style.transformOrigin = "180px 115px"; }
    if (sel < 0) { setA(MEM.vAng || 0); return; }
    MEM.vAng = to;
    if (RM) { setA(to); return; }
    var dots = [], t0 = 0;
    H.addTick(function (t) {
      if (!f.isConnected) return;
      vel += (to - ang) * 0.06; vel *= 0.82; ang += vel; setA(ang);
      if (!t0) t0 = t;
      if (t - t0 > 500) {
        var a = (to - 90) * Math.PI / 180, ph = ((t - t0) / 1600) % 1, h = "";
        for (var k = 0; k < 4; k++) { var u = (ph + k / 4) % 1, r = 16 + u * 52, side = k % 2 ? 4 : -4; h += '<circle cx="' + (180 + r * Math.cos(a) - side * Math.sin(a)).toFixed(1) + '" cy="' + (115 + r * Math.sin(a) + side * Math.cos(a)).toFixed(1) + '" r="2.6" opacity="' + (1 - u).toFixed(2) + '"/>'; }
        steps.innerHTML = h;
      }
    });
  }

  /* ---------- 6 · Action: commit, slip, recommit ---------- */
  function actionHTML(arg) {
    var s = '<rect width="360" height="230" class="pz-bg"/><path d="M0 150 C 90 140, 270 168, 360 150 L360 230 L0 230 Z" class="at-water"/><path d="M0 172 C 90 162, 270 190, 360 172" class="at-wave"/>' +
      '<g class="at-path"></g><g class="at-me">' + person(0, 0, 1.25, "pz-p") + '</g><g class="at-splash"><circle r="8"/><circle r="15"/></g>';
    return fig("action", arg, s, "<b>Commit.</b><span>Take one small step.</span>", '<button type="button" class="pvz-b at-go">Take a step</button>', "Stepping stones across a stream. One stone is a slip; the figure goes into the water, then climbs back and keeps going. Nothing is counted.");
  }
  function actionMount(f) {
    var path = f.querySelector(".at-path"), me = f.querySelector(".at-me"), sp = f.querySelector(".at-splash"), cap = f.querySelector(".pvz-cap"), b = f.querySelector(".at-go");
    var S = MEM.at || { i: 0, slip: false, base: 0 }; MEM.at = S;
    function sx(k) { return 40 + (k - S.base) * 62; }
    function sy(k) { return 158 + Math.sin(k * 1.7) * 6; }
    function kind(k) { return k % 5 === 3 ? "slip" : k % 5 === 4 ? "recommit" : k === 0 ? "commit" : ""; }
    function drawStones() {
      var h = ""; for (var k = S.base; k < S.base + 6; k++) { var kd = kind(k); h += '<g class="at-st ' + kd + '"><ellipse cx="' + sx(k) + '" cy="' + sy(k) + '" rx="24" ry="8"/>' + (kd ? '<text x="' + sx(k) + '" y="' + (sy(k) + 24) + '" text-anchor="middle">' + kd + "</text>" : "") + "</g>"; }
      path.innerHTML = h;
    }
    function place(k, dip) { me.style.transform = "translate(" + sx(k) + "px," + (sy(k) - 4 + (dip ? 22 : 0)) + "px) rotate(" + (dip ? -14 : 0) + "deg)"; sp.style.transform = "translate(" + sx(k) + "px," + (sy(k) + 4) + "px)"; sp.style.opacity = dip ? 1 : 0; f.setAttribute("data-slip", dip ? 1 : 0); }
    function msg() {
      if (S.slip) { cap.innerHTML = "<b>Slip.</b><span>This is part of it, not the end of it. The perfectionist quits here; you can recommit.</span>"; b.textContent = "Recommit"; }
      else { var kd = kind(S.i); cap.innerHTML = kd === "recommit" ? "<b>Recommit.</b><span>Back on the path. The pattern you’re building includes the slips.</span>" : "<b>Commit.</b><span>Take one small step.</span>"; b.textContent = "Take a step"; }
    }
    b.addEventListener("click", function () {
      if (S.slip) { S.slip = false; S.i++; }
      else { S.i++; if (kind(S.i) === "slip") S.slip = true; }
      if (S.i - S.base > 3) S.base = S.i - 1;
      drawStones(); place(S.i, S.slip); msg();
    });
    drawStones(); place(S.i, S.slip); msg();
  }

  /* ---------- the three pillars (ACT home hero) ---------- */
  R.pillars = {
    html: function () {
      var P = [["open", "Open up", 136, 96, "#5f9e8f"], ["present", "Be present", 224, 96, "#6f8fc4"], ["matters", "Do what matters", 180, 158, "#d9a441"]];
      var s = '<rect width="360" height="230" class="pz-bg"/>' + P.map(function (p) { return '<g class="pl-c" role="button" tabindex="0" data-p="' + p[0] + '" aria-label="' + p[1] + '"><circle cx="' + p[2] + '" cy="' + p[3] + '" r="62" style="fill:' + p[4] + '"/><text x="' + (p[2] + (p[0] === "open" ? -30 : p[0] === "present" ? 30 : 0)) + '" y="' + (p[3] + (p[0] === "matters" ? 40 : -26)) + '" text-anchor="middle">' + p[1] + "</text></g>"; }).join("") + '<text x="180" y="120" text-anchor="middle" class="pl-mid">flexibility</text>';
      return '<figure class="vz pvz pvz-pillars" data-vz="pillars" data-arg=""><svg viewBox="0 0 360 230" class="vz-svg" role="img" aria-label="Three overlapping circles: open up, be present, do what matters. Where they overlap is psychological flexibility.">' + s + '</svg><figcaption class="pvz-cap" aria-live="polite"><b>Three moves, overlapping.</b><span>Tap a circle.</span></figcaption></figure>';
    },
    mount: function (f) {
      var A = X().C.act, cap = f.querySelector(".pvz-cap"), on = null;
      f.querySelectorAll(".pl-c").forEach(function (g) {
        function go() { var id = g.getAttribute("data-p"); on = on === id ? null : id; f.setAttribute("data-on", on || ""); var pl = A.pillars.filter(function (x) { return x.id === on; })[0];
          cap.innerHTML = pl ? "<b>" + e(pl.n) + ": " + pl.pv.map(function (k) { return e(A.pivots.filter(function (p) { return p.id === k; })[0].n); }).join(" + ") + "</b><span>" + e(pl.x) + "</span>" : "<b>Three moves, overlapping.</b><span>Tap a circle.</span>"; }
        g.addEventListener("click", go); g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); } });
      });
    }
  };

  var B = { defusion: [defusionHTML, defusionMount], self: [selfHTML, selfMount], acceptance: [acceptHTML, acceptMount], presence: [presenceHTML, presenceMount], values: [valuesHTML, valuesMount], action: [actionHTML, actionMount] };
  R.pivot = {
    html: function (arg) { var id = String(arg || "").split(":")[0]; return B[id] ? B[id][0](String(arg)) : ""; },
    mount: function (f, arg) { var id = String(arg || "").split(":")[0]; if (B[id]) B[id][1](f, String(arg)); }
  };
})();


/* PsyDev, part 20: the hexaflex as a sky view (Hayes). Trap hexagon → pivot ring → liberation hexagon.
   Studio primitives: threads (what passes from one side to the other) + chain (a dot travels the thread).
   arg "" = ACT home (interactive); arg "mini:<pivotId>" = small map in the Walk (one pair lit). Memory only. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, RM = H.RM();
  var MEM = { done: {} };
  function X() { return V.ctx ? V.ctx() : null; }
  /* hex positions: top, upper-right, lower-right, bottom, lower-left, upper-left */
  var ORD = ["self", "acceptance", "presence", "action", "values", "defusion"];
  var COL = { defusion: "#5f9e8f", acceptance: "#5f9e8f", presence: "#6f8fc4", self: "#6f8fc4", values: "#d9a441", action: "#d9a441" };
  var TL = { defusion: ["Cognitive", "fusion"], self: ["Conceptualized", "self"], acceptance: ["Experiential", "avoidance"], presence: ["Rigid", "attention"], values: ["Compliant", "goals"], action: ["Avoidant", "persistence"] };
  var PL = { defusion: ["Defusion"], self: ["Perspective-", "taking self"], acceptance: ["Acceptance"], presence: ["Presence"], values: ["Chosen", "values"], action: ["Committed", "action"] };
  var LC = [96, 130], RC = [304, 130], RAD = 70, RING = [200, 128];
  function pos(c, k) { var a = (-90 + k * 60) * Math.PI / 180; return [c[0] + RAD * Math.cos(a), c[1] + RAD * Math.sin(a)]; }
  function thread(k) {
    var a = pos(LC, k), b = pos(RC, k), dy = (k % 3) * 3 - 3;
    return "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + " C " + (a[0] + 60) + " " + (a[1] * 0.4 + 128 * 0.6).toFixed(1) + ", " + (RING[0] - 40) + " " + (128 + dy) + ", " + RING[0] + " " + (128 + dy) + " S " + (b[0] - 60) + " " + (b[1] * 0.4 + 128 * 0.6).toFixed(1) + ", " + b[0].toFixed(1) + " " + b[1].toFixed(1);
  }
  function txt(x, y, L, cls) { return '<text x="' + x.toFixed(1) + '" y="' + (y - (L.length - 1) * 5.5 + 3.5).toFixed(1) + '" text-anchor="middle" class="' + cls + '">' + L.map(function (l, i) { return '<tspan x="' + x.toFixed(1) + '" dy="' + (i ? 11 : 0) + '">' + e(l) + "</tspan>"; }).join("") + "</text>"; }
  function svg(mini, lit) {
    var s = '<rect width="400" height="246" class="hx-bg"/>';
    if (!mini) s += '<text x="96" y="22" text-anchor="middle" class="hx-h">The trap</text><text x="200" y="22" text-anchor="middle" class="hx-h">The pivot</text><text x="304" y="22" text-anchor="middle" class="hx-h">Liberation</text>';
    s += '<g class="hx-edges">' + [LC, RC].map(function (c, side) { var p = ORD.map(function (_, k) { return pos(c, k); }); return '<path class="hx-e' + (side ? " r" : "") + '" d="M' + p.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L") + ' Z"/>'; }).join("") + "</g>";
    s += '<g class="hx-th">' + ORD.map(function (id, k) { return '<path class="hx-t" data-id="' + id + '" d="' + thread(k) + '" style="stroke:' + COL[id] + '"/>'; }).join("") + "</g>";
    s += '<g class="hx-ring"><ellipse cx="200" cy="128" rx="12" ry="34"/><ellipse cx="204" cy="128" rx="12" ry="34"/><ellipse cx="196" cy="128" rx="12" ry="34"/></g>';
    s += ORD.map(function (id, k) {
      var a = pos(LC, k), b = pos(RC, k), on = mini ? lit === id : !!MEM.done[id], dim = mini && lit !== id;
      return '<g class="hx-pair' + (on ? " on" : "") + (dim ? " dim" : "") + '" data-id="' + id + '"' + (mini ? "" : ' role="button" tabindex="0" aria-label="' + e(TL[id].join(" ") + " to " + PL[id].join("").replace("-", "-")) + '"') + ">" +
        '<rect class="hx-trap" x="' + (a[0] - 29).toFixed(1) + '" y="' + (a[1] - 17).toFixed(1) + '" width="58" height="34" rx="4"/>' + (mini ? "" : txt(a[0], a[1], TL[id], "hx-tl")) +
        '<circle class="hx-lib" cx="' + b[0].toFixed(1) + '" cy="' + b[1].toFixed(1) + '" r="21" style="--c:' + COL[id] + '"/>' + (mini ? "" : txt(b[0], b[1], PL[id], "hx-ll")) + "</g>";
    }).join("");
    if (!mini) { var WK = ((X() || {}).C || {}).feel; WK = WK ? WK.walk : []; s += '<g class="hx-steps" aria-hidden="true">' + ORD.map(function (id, k) {
      var ns = []; WK.forEach(function (w, i) { if ((w.act || {}).pv === id) ns.push(i + 1); }); if (!ns.length) return "";
      var b = pos(RC, k), x = b[0], y = b[1] + 32;
      return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" class="hx-sn" style="fill:' + COL[id] + '">' + ns.join(" · ") + "</text>"; }).join("") + "</g>"; }
    s += '<circle r="4.5" class="hx-dot" cx="-20" cy="-20"/>';
    return s;
  }
  function capHome(id) {
    var A = X().C.act, p = id && A.pivots.filter(function (x) { return x.id === id; })[0];
    if (!p) return "<b>The sky view.</b><span>On the left, what you learned back then and still run on. On the right, how you live now and forward. Tap a circle to pivot it across and open it.</span>";
    return "<b>" + e(p.trap[0]) + " → " + e(p.pivot[0]) + "</b>";
  }
  function travel(f, id, done) {
    var path = f.querySelector('.hx-t[data-id="' + id + '"]'), dot = f.querySelector(".hx-dot");
    if (!path || RM) { if (done) done(); return; }
    var L = path.getTotalLength(), t0 = 0, dur = 1300;
    dot.style.fill = COL[id]; f.setAttribute("data-run", id);
    H.addTick(function tick(t) {
      if (!f.isConnected || f.getAttribute("data-run") !== id) return;
      if (!t0) t0 = t; var u = Math.min(1, (t - t0) / dur), q = path.getPointAtLength(L * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2));
      dot.setAttribute("cx", q.x); dot.setAttribute("cy", q.y);
      if (u >= 1) { f.setAttribute("data-run", ""); dot.setAttribute("cx", -20); if (done) done(); }
    });
  }
  R.hexaflex = {
    html: function (arg) {
      var m = String(arg || "").match(/^mini:(\w+)/), lit = m ? m[1] : "";
      if (m) return '<span class="hxm" data-vz="hexaflex" data-arg="' + e(arg) + '"><svg viewBox="0 0 400 246" class="vz-svg" aria-hidden="true">' + svg(true, lit) + "</svg></span>";
      return '<figure class="vz pvz hx" data-vz="hexaflex" data-arg=""><svg viewBox="0 0 400 246" class="vz-svg" role="group" aria-label="The hexaflex. Six traps on the left pass through a pivot ring to six liberation points on the right: fusion to defusion, conceptualized self to perspective-taking self, avoidance to acceptance, rigid attention to presence, compliant goals to chosen values, avoidant persistence to committed action.">' + svg(false) + '</svg><figcaption class="pvz-cap" aria-live="polite">' + capHome(MEM.last) + '</figcaption><div class="pvz-ctl"><button type="button" class="pvz-b hx-all">' + (Object.keys(MEM.done).length === 6 ? "Back to the trap" : "Pivot all six") + "</button></div></figure>";
    },
    mount: function (f, arg) {
      var m = String(arg || "").match(/^mini:(\w+)/);
      if (m) {
        if (RM) return; var id = m[1];
        var loop = function () { if (!f.isConnected) return; travel(f, id, function () { setTimeout(loop, 900); }); };
        setTimeout(loop, 400); return;
      }
      var cap = f.querySelector(".pvz-cap"), all = f.querySelector(".hx-all");
      function pivot(id, quiet) {
        var g = f.querySelector('.hx-pair[data-id="' + id + '"]');
        MEM.last = id; cap.innerHTML = capHome(id); tell(id);
        if (MEM.done[id]) return;
        travel(f, id, function () { MEM.done[id] = true; g.classList.add("on"); sync(); });
      }
      function tell(id) { try { document.dispatchEvent(new CustomEvent("psydev:pivot", { detail: { id: id } })); } catch (x) {} }
      function sync() { all.textContent = Object.keys(MEM.done).length === 6 ? "Back to the trap" : "Pivot all six"; }
      f.querySelectorAll(".hx-pair").forEach(function (g) {
        var id = g.getAttribute("data-id");
        g.addEventListener("click", function () { pivot(id); });
        g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pivot(id); } });
      });
      all.addEventListener("click", function () {
        if (Object.keys(MEM.done).length === 6) { MEM.done = {}; MEM.last = null; f.querySelectorAll(".hx-pair").forEach(function (g) { g.classList.remove("on"); }); cap.innerHTML = capHome(null); sync(); tell(""); return; }
        var left = ORD.filter(function (id) { return !MEM.done[id]; }), i = 0;
        (function next() { if (i >= left.length || !f.isConnected) return; var id = left[i++]; MEM.last = id; cap.innerHTML = capHome(id); tell(id); travel(f, id, function () { MEM.done[id] = true; var g = f.querySelector('.hx-pair[data-id="' + id + '"]'); if (g) g.classList.add("on"); sync(); setTimeout(next, RM ? 0 : 150); }); })();
      });
    }
  };
})();


/* PsyDev, part 25: "This world from each stage" (mirror of the stage pages' "Ten Worlds from here").
   Studio primitives: snap-strip (a row of the eight figures) + step-through (one line at a time). Memory only. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e;
  var ORDER = ["early", "diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"], MEM = {};
  function X() { return V.ctx ? V.ctx() : null; }
  function sname(sid) { var s = H.stage(sid); return sid === "early" ? "Early self" : (s ? H.txt(s.name) : sid); }
  function the(sid) { return sid === "early" ? "the early self" : "the " + sname(sid); }
  function panel(wid, m) {
    var C = X().C, W = (C.wfh || {})[wid] || {}, w = H.world(wid), wn = H.txt(w.name);
    if (m.all) return '<ol class="wf-all">' + ORDER.map(function (sid) { return '<li><b>' + e(sname(sid)) + "</b> " + e(W[sid] || "") + "</li>"; }).join("") + '</ol><button type="button" class="ui-link wf-x">Show one at a time</button>';
    if (!m.s) return '<p class="wf-hint">Tap a stage to see ' + e(wn) + " from there.</p>";
    return '<p class="wf-k">' + e(wn) + " · from " + e(the(m.s)) + '</p><p class="wf-l">' + e(W[m.s] || "") + '</p><div class="wf-go"><button type="button" class="ui-link" data-act="nav" data-r="stage/' + e(m.s) + '/glance">Open ' + e(the(m.s)) + '</button><button type="button" class="ui-link wf-allb">All eight at once</button></div>';
  }
  R.wfrom = {
    html: function (wid) {
      var m = MEM[wid] || (MEM[wid] = { s: null, all: false });
      return '<div class="wf" data-vz="wfrom" data-arg="' + e(wid) + '"><div class="wf-row" role="group" aria-label="The stages">' + ORDER.map(function (sid) {
        return '<button type="button" class="wf-s" data-s="' + sid + '" aria-pressed="' + (m.s === sid && !m.all) + '"><span class="wf-img"><img class="o4-dy" src="img/st-' + sid + '.webp" alt="" loading="lazy" decoding="async"><img class="o4-nt" src="img/st-' + sid + '-n.webp" alt="" loading="lazy" decoding="async"></span><span class="wf-n">' + e(sname(sid)) + "</span></button>";
      }).join("") + '</div><div class="wf-out" aria-live="polite">' + panel(wid, m) + "</div></div>";
    },
    mount: function (el, wid) {
      var m = MEM[wid], out = el.querySelector(".wf-out");
      function draw() { el.querySelectorAll(".wf-s").forEach(function (b) { b.setAttribute("aria-pressed", String(!m.all && b.getAttribute("data-s") === m.s)); }); out.innerHTML = panel(wid, m); }
      el.addEventListener("click", function (ev) {
        var b = ev.target.closest(".wf-s"); if (b) { var s = b.getAttribute("data-s"); m.all = false; m.s = m.s === s ? null : s; draw(); return; }
        if (ev.target.closest(".wf-allb")) { m.all = true; draw(); return; }
        if (ev.target.closest(".wf-x")) { m.all = false; draw(); }
      });
    }
  };
})();


/* PsyDev, part 34: the six turns of a map (an emotional hexaflex). Held hexagon → ensō → open hexagon.
   Studio primitives: threads + chain (as the ACT sky view). arg "" = teaching (tap a pair);
   arg "map:<id=c|k,...>:<main>" = the reveal (c = crossed, k = checked). Memory only. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e, RM = H.RM();
  function X() { return V.ctx ? V.ctx() : null; }
  var SET = "mf";
  var GSETS = { ripen: 1, frame: 1, step: 1 };
  function useSet(arg) { var s = String(arg || ""), mm = s.match(/^(bw|ripen|frame|step)\//); if (mm) { SET = mm[1]; return s.slice(mm[0].length); } SET = "mf"; return s; }
  var PC = { defusion: "#5f9e8f", acceptance: "#5f9e8f", presence: "#6f8fc4", self: "#6f8fc4", values: "#d9a441", action: "#d9a441" };
  var LC = [96, 130], RC = [304, 130], RAD = 70, RING = [200, 128];
  function P() { return GSETS[SET] ? X().C.grow.tabs[SET].pv : X().C.feel[SET].pv; }
  function ORDF() { return P().list.map(function (x) { return x.id; }); }
  function item(id) { return P().list.filter(function (x) { return x.id === id; })[0]; }
  function col(id) { var it = item(id); return it.c || PC[it.act[0]]; }
  function pos(c, k) { var a = (-90 + k * 60) * Math.PI / 180; return [c[0] + RAD * Math.cos(a), c[1] + RAD * Math.sin(a)]; }
  function thread(k) {
    var a = pos(LC, k), b = pos(RC, k), dy = (k % 3) * 3 - 3;
    return "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + " C " + (a[0] + 60) + " " + (a[1] * 0.4 + 128 * 0.6).toFixed(1) + ", " + (RING[0] - 40) + " " + (128 + dy) + ", " + RING[0] + " " + (128 + dy) + " S " + (b[0] - 60) + " " + (b[1] * 0.4 + 128 * 0.6).toFixed(1) + ", " + b[0].toFixed(1) + " " + b[1].toFixed(1);
  }
  function txt(x, y, L, cls) { return '<text x="' + x.toFixed(1) + '" y="' + (y - (L.length - 1) * 5.5 + 3.5).toFixed(1) + '" text-anchor="middle" class="' + cls + '">' + L.map(function (l, i) { return '<tspan x="' + x.toFixed(1) + '" dy="' + (i ? 11 : 0) + '">' + e(l) + "</tspan>"; }).join("") + "</text>"; }
  function enso() { return '<g class="mfx-enso" aria-hidden="true"><path d="M200 92 C 224 92 236 112 236 128 C 236 150 220 166 200 166 C 178 166 164 150 164 128 C 164 108 178 95 196 93"/><circle cx="200" cy="128" r="22"/></g>'; }
  function svg(st, teach) {
    var S = P(), s = '<rect width="400" height="246" class="mfx-bg"/>';
    s += '<text x="96" y="22" text-anchor="middle" class="mfx-h">' + e(S.sides[0]) + '</text><text x="304" y="22" text-anchor="middle" class="mfx-h">' + e(S.sides[1]) + "</text>";
    s += '<g class="mfx-edges">' + [LC, RC].map(function (c, side) { var p = ORDF().map(function (_, k) { return pos(c, k); }); return '<path class="mfx-e' + (side ? " r" : "") + '" d="M' + p.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L") + ' Z"/>'; }).join("") + "</g>";
    s += '<g class="mfx-th">' + ORDF().map(function (id, k) { return '<path class="mfx-t' + (st[id] === "c" ? " on" : "") + '" data-id="' + id + '" d="' + thread(k) + '" style="stroke:' + col(id) + '"/>'; }).join("") + "</g>" + enso();
    s += ORDF().map(function (id, k) {
      var it = item(id), a = pos(LC, k), b = pos(RC, k), v = st[id] || "";
      return '<g class="mfx-pair' + (v === "c" ? " on" : v === "k" ? " chk" : "") + (teach ? "" : (v ? "" : " dim")) + '" data-id="' + id + '"' + (teach ? ' role="button" tabindex="0" aria-label="' + e(it.held.join(" ") + " to " + it.opens.join(" ")) + '"' : "") + ">" +
        '<rect class="mfx-held" x="' + (a[0] - 30).toFixed(1) + '" y="' + (a[1] - 17).toFixed(1) + '" width="60" height="34" rx="9"/>' + txt(a[0], a[1], it.held, "mfx-tl") +
        '<circle class="mfx-open" cx="' + b[0].toFixed(1) + '" cy="' + b[1].toFixed(1) + '" r="22" style="--c:' + col(id) + '"/>' + txt(b[0], b[1], it.opens, "mfx-ll") + "</g>";
    }).join("");
    return s + '<circle r="4.5" class="mfx-dot" cx="-20" cy="-20"/>';
  }
  function travel(f, id, done) {
    var path = f.querySelector('.mfx-t[data-id="' + id + '"]'), dot = f.querySelector(".mfx-dot");
    if (!path || RM) { if (done) done(); return; }
    var L = path.getTotalLength(), t0 = 0, dur = 1400;
    dot.style.fill = col(id); f.setAttribute("data-run", id);
    H.addTick(function (t) {
      if (!f.isConnected || f.getAttribute("data-run") !== id) return;
      if (!t0) t0 = t; var u = Math.min(1, (t - t0) / dur), q = path.getPointAtLength(L * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2));
      dot.setAttribute("cx", q.x); dot.setAttribute("cy", q.y);
      if (u >= 1) { f.setAttribute("data-run", ""); dot.setAttribute("cx", -20); if (done) done(); }
    });
  }
  function parse(arg) { var st = {}, main = ""; var nv = String(arg || "").match(/^nav:?(\w*)/); if (nv) { if (nv[1]) st[nv[1]] = "c"; return { st: st, main: nv[1], map: false, nav: true }; } var m = String(arg || "").match(/^map:([^:]*):?(\w*)/); if (m) { m[1].split(",").forEach(function (p) { var q = p.split("="); if (q[0]) st[q[0]] = q[1]; }); main = m[2]; } return { st: st, main: main, map: !!m }; }
  var ACTN = { presence: "Presence", acceptance: "Acceptance", defusion: "Defusion", self: "Self as context", values: "Values", action: "Committed action" };
  function cap(id) {
    var it = id && item(id);
    if (!it) return "<b>Six turns.</b><span>" + e(P().lead) + " Tap a pair.</span>";
    if (!it.act) return "<b>" + e(it.held.join(" ")) + " → " + e(it.opens.join(" ")) + "</b><span>" + e(it.x) + "</span>";
    return "<b>" + e(it.held.join(" ")) + " → " + e(it.opens.join(" ")) + '</b><span class="mfx-q">Screen ' + it.scr + ": " + e(it.q) + "</span><span>" + e(it.x) + '</span><span class="mfx-act">In the walk: ' + it.act.map(function (a) { return '<i style="--c:' + PC[a] + '">' + e(ACTN[a]) + "</i>"; }).join(" ") + "</span>";
  }
  R.mfhex = {
    html: function (arg) {
      var orig = arg || ""; arg = useSet(arg); var p = parse(arg), lbl = GSETS[SET] ? "The six turns of " + X().C.grow.tabs[SET].t + ": on the left, where it narrows; through the ensō; on the right, where it grows." + (p.nav ? " Tap a pair to open it below." : p.map ? " The ones this practice made are lit." : "") : p.nav ? "The six turns of a map: on the left, where a feeling held; through the ensō; on the right, where it opens. Tap a pair to open it below." : p.map ? "The six turns of a map, with the ones this map made lit." : "The six turns of a map: on the left, where a feeling held; through the ensō; on the right, where it opens. Tap a pair to read it.";
      return '<figure class="vz pvz mfx' + (p.map ? " mfx-map" : "") + '" data-vz="mfhex" data-arg="' + e(orig) + '"><svg viewBox="0 0 400 246" class="vz-svg" role="' + (p.map ? "img" : "group") + '" aria-label="' + e(lbl) + '">' + svg(p.st, !p.map) + "</svg>" + (p.map || p.nav ? "" : '<figcaption class="pvz-cap" aria-live="polite">' + cap("") + "</figcaption>") + "</figure>";
    },
    mount: function (f, arg) {
      arg = useSet(arg); var mySet = SET, p = parse(arg);
      if (p.nav && p.main) f.querySelectorAll(".mfx-pair").forEach(function (g) { g.classList.toggle("sel", g.getAttribute("data-id") === p.main); });
      if (p.map) {
        if (RM || !p.main) return;
        var loop = function () { if (!f.isConnected) return; SET = mySet; travel(f, p.main, function () { setTimeout(loop, 1600); }); };
        setTimeout(loop, 500); return;
      }
      var c = f.querySelector(".pvz-cap");
      f.querySelectorAll(".mfx-pair").forEach(function (g) {
        var id = g.getAttribute("data-id");
        function go() { SET = mySet; f.querySelectorAll(".mfx-pair").forEach(function (x) { x.classList.toggle("sel", x === g); if (p.nav && x !== g) { x.classList.remove("on"); var tt = f.querySelector('.mfx-t[data-id="' + x.getAttribute("data-id") + '"]'); if (tt) tt.classList.remove("on"); } }); if (c) c.innerHTML = cap(id); if (p.nav) { try { document.dispatchEvent(new CustomEvent("psydev:mfturn", { detail: { id: id, set: mySet } })); } catch (x) {} } travel(f, id, function () { g.classList.add("on"); var t = f.querySelector('.mfx-t[data-id="' + id + '"]'); if (t) t.classList.add("on"); }); }
        g.addEventListener("click", go);
        g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); } });
      });
    }
  };
})();

/* PsyDev, part 35: six small metaphor drawings for the six turns. One touch each: tap (or Enter, or the button)
   makes the turn; tap again returns. Studio primitive: two-faces (one move, two settings). Memory only. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e;
  function X() { return V.ctx ? V.ctx() : null; }
  function it(id) { var F = X().C.feel, GW = X().C.grow, gl = GW ? GW.tabs.ripen.pv.list.concat(GW.tabs.frame.pv.list, GW.tabs.step.pv.list) : []; return F.mf.pv.list.concat(F.bw ? F.bw.pv.list : [], gl).filter(function (x) { return x.id === id; })[0]; }
  function pill(x, y, w, t, c, cls, d) { return '<g class="mm-in ' + (cls || "") + '" style="transition-delay:' + (d || 0) + 's"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="22" rx="11" class="mm-pill" style="--c:' + c + '"/><text x="' + (x + w / 2) + '" y="' + (y + 15) + '" text-anchor="middle" class="mm-pt" style="--c:' + c + '">' + e(t) + "</text></g>"; }
  var D = {
    head: function () {
      var s = '<path d="M84 70 C 84 62 136 62 136 70 L 142 126 L 124 126 L 122 156 L 98 156 L 96 126 L 78 126 Z" class="mm-body"/><circle cx="110" cy="42" r="20" class="mm-headc"/>';
      s += '<path d="M98 40 C 106 28 122 54 114 36 C 106 54 126 48 120 38" class="mm-out mm-loop"/><text x="40" y="30" class="mm-l mm-out">replaying it</text>';
      s += '<line x1="110" y1="62" x2="110" y2="156" class="mm-in mm-drop"/>';
      [["chest", 84, "#c4472c", 0.2], ["belly", 112, "#d9a441", 0.4], ["feet", 160, "#5f9e8f", 0.6]].forEach(function (d) { s += '<g class="mm-in" style="transition-delay:' + d[3] + 's"><circle cx="110" cy="' + d[1] + '" r="6" style="fill:' + d[2] + '"/><line x1="118" y1="' + d[1] + '" x2="176" y2="' + d[1] + '" class="mm-tie"/><text x="182" y="' + (d[1] + 4) + '" class="mm-t">' + d[0] + "</text></g>"; });
      return s + '<line x1="70" y1="162" x2="150" y2="162" class="mm-in mm-ground"/><text x="300" y="90" text-anchor="middle" class="mm-l mm-in">present, physical</text><text x="300" y="104" text-anchor="middle" class="mm-l mm-in">information</text>';
    },
    window: function () {
      var s = '<rect x="14" y="62" width="332" height="50" class="mm-band"/><line x1="14" y1="62" x2="346" y2="62" class="mm-rail"/><line x1="14" y1="112" x2="346" y2="112" class="mm-rail"/>';
      s += '<text x="20" y="30" class="mm-l">too much: wired, urgent</text><text x="20" y="154" class="mm-l">too little: heavy, far away</text>';
      s += '<polyline points="20,88 46,40 70,80 94,30 120,74 146,124 178,150 214,150 240,96 262,36 290,82 318,140 344,120" class="mm-out mm-spike"/>';
      s += '<path d="M20 90 C 60 70 90 106 130 86 S 200 70 240 90 S 310 100 344 86" class="mm-in mm-calm"/><text x="182" y="132" text-anchor="middle" class="mm-l mm-in">the window: alive, workable</text>';
      return s;
    },
    doses: function () {
      var s = '<path d="M14 150 C 50 150 70 40 118 40 C 136 40 146 54 146 70 C 130 64 122 80 122 150 Z" class="mm-out mm-bigwave"/><text x="70" y="166" text-anchor="middle" class="mm-l mm-out">all of it at once</text>';
      s += '<g class="mm-in"><circle cx="196" cy="112" r="26" class="mm-edge"/><text x="196" y="108" text-anchor="middle" class="mm-t s">a little of</text><text x="196" y="121" text-anchor="middle" class="mm-t s">the edge</text>';
      s += '<circle cx="306" cy="112" r="28" class="mm-ok"/><text x="306" y="108" text-anchor="middle" class="mm-t s">an OK</text><text x="306" y="121" text-anchor="middle" class="mm-t s">place</text>';
      s += '<path d="M222 112 C 244 86 268 86 280 112" class="mm-dash"/><circle cx="251" cy="96" r="6" class="mm-swing"/><text x="251" y="160" text-anchor="middle" class="mm-l">back and forth</text></g>';
      return s;
    },
    rhythm: function () {
      var s = '<g class="mm-out mm-coilg"><rect x="34" y="44" width="120" height="86" rx="10" class="mm-box"/><path d="M50 87 C 50 62 66 62 66 87 C 66 112 82 112 82 87 C 82 62 98 62 98 87 C 98 112 114 112 114 87 C 114 62 130 62 130 87 C 130 112 138 112 138 87" class="mm-coil"/></g><text x="94" y="154" text-anchor="middle" class="mm-l mm-out">wound tight, nowhere to go</text>';
      s += '<g class="mm-in"><circle cx="214" cy="86" r="28" class="mm-lr l"/><text x="214" y="90" text-anchor="middle" class="mm-t w">left</text><circle cx="308" cy="86" r="28" class="mm-lr r"/><text x="308" y="90" text-anchor="middle" class="mm-t w">right</text>';
      s += '<path d="M242 86 C 256 66 266 106 280 86" class="mm-dash"/><text x="261" y="150" text-anchor="middle" class="mm-l">left, right, slowly</text></g>';
      return s;
    },
    breath: function () {
      var s = '<line x1="16" y1="136" x2="344" y2="136" class="mm-track"/>';
      s += '<polyline points="20,70 34,46 48,72 62,46 76,72 90,46 104,72 118,48 132,72 146,46 160,72 174,48 188,72 202,46 216,72 230,48 244,72 258,46 272,72 286,48 300,72 314,48 328,72" class="mm-out mm-spike"/><text x="174" y="104" text-anchor="middle" class="mm-l mm-out">quick, high, held</text>';
      s += '<path d="M20 132 C 50 132 70 52 104 52 C 150 52 220 132 300 132 L 340 132" class="mm-in mm-calm2"/><text x="34" y="100" class="mm-l mm-in">in</text><text x="214" y="82" class="mm-l mm-in">a longer way out</text>';
      return s;
    },
    finish: function () {
      var s = '<line x1="16" y1="140" x2="344" y2="140" class="mm-track"/>';
      s += '<g class="mm-out"><path d="M30 138 C 70 138 90 54 132 54" class="mm-cut"/><line x1="138" y1="38" x2="138" y2="92" class="mm-stop"/><path d="M138 70 C 180 92 170 160 90 160 C 56 160 42 150 36 142" class="mm-loopback"/></g><text x="100" y="30" class="mm-l mm-out">cut off at the peak, loops back</text>';
      s += '<path d="M30 138 C 90 138 120 42 180 42 C 240 42 270 138 334 138" class="mm-in mm-whole"/><text x="66" y="104" class="mm-l mm-in">rises</text><text x="180" y="32" text-anchor="middle" class="mm-l mm-in">peaks</text><text x="262" y="104" class="mm-l mm-in">settles</text>';
      return s;
    },
    name: function () {
      var s = '<g class="mm-out mm-fog"><ellipse cx="70" cy="82" rx="54" ry="32" class="mm-cloud"/><ellipse cx="50" cy="94" rx="34" ry="22" class="mm-cloud d"/><ellipse cx="94" cy="92" rx="36" ry="24" class="mm-cloud d"/><text x="70" y="86" text-anchor="middle" class="mm-t b">stressed · bad · off</text></g>';
      s += '<line x1="126" y1="86" x2="152" y2="86" class="mm-beam"/><polygon points="176,38 142,124 210,124" class="mm-prism"/><polygon points="176,54 154,116 198,116" class="mm-prism2"/>';
      var W = [["irritated", "#c4472c", 30], ["violated", "#d9a441", 64], ["lonely", "#5f9e8f", 98], ["ashamed", "#6f8fc4", 132]];
      W.forEach(function (w, i) { s += '<line x1="198" y1="' + (78 + i * 8) + '" x2="262" y2="' + (w[2] + 11) + '" class="mm-in mm-ray" style="stroke:' + w[1] + ";transition-delay:" + (0.25 + i * 0.12) + 's"/>' + pill(264, w[2], 84, w[0], w[1], "", 0.45 + i * 0.12); });
      return s + '<text x="70" y="150" text-anchor="middle" class="mm-l mm-out">a cloud</text><text x="352" y="166" text-anchor="end" class="mm-l mm-in">exact signals you can use</text>';
    },
    armor: function () {
      var s = '<g class="mm-core"><circle cx="150" cy="84" r="36" class="mm-corec"/><text x="150" y="80" text-anchor="middle" class="mm-t">hurt</text><text x="150" y="96" text-anchor="middle" class="mm-t">scared</text></g>';
      s += '<g class="mm-out mm-shield"><path d="M150 30 L206 46 L198 112 L150 142 L102 112 L94 46 Z" class="mm-sh"/><text x="150" y="82" text-anchor="middle" class="mm-t w">resentful</text><text x="150" y="98" text-anchor="middle" class="mm-t w s">the armor</text></g>';
      s += '<g class="mm-side"><path d="M214 84 C 240 84 246 60 266 60" class="mm-dash"/><rect x="266" y="46" width="86" height="28" rx="14" class="mm-line"/><text x="309" y="64" text-anchor="middle" class="mm-t s">or: a clean line</text></g>';
      return s + '<text x="150" y="166" text-anchor="middle" class="mm-l mm-in">what it was guarding</text>';
    },
    verdict: function () {
      var s = '<line x1="16" y1="118" x2="344" y2="118" class="mm-track"/><text x="16" y="140" class="mm-l">before</text><text x="344" y="140" text-anchor="end" class="mm-l">today</text>';
      s += '<g class="mm-band"><rect x="40" y="62" width="250" height="40" rx="8" class="mm-bandr"/><text x="165" y="87" text-anchor="middle" class="mm-t w mm-out">“I’m always too much.”</text><text x="80" y="87" text-anchor="middle" class="mm-t w s mm-in">a thought</text></g>';
      s += '<line x1="140" y1="40" x2="140" y2="134" class="mm-in mm-div"/><text x="140" y="34" text-anchor="middle" class="mm-l mm-in">the divider</text>';
      s += '<circle cx="270" cy="118" r="9" class="mm-today"/><text x="270" y="160" text-anchor="middle" class="mm-t mm-in s">what happened: no reply yet</text>';
      return s;
    },
    need: function () {
      var s = '<path d="M14 86 Q 34 66 54 86 T 94 86 T 134 86" class="mm-wave"/>';
      s += '<g class="mm-out mm-wall"><rect x="138" y="36" width="22" height="100" rx="3" class="mm-wallr"/><line x1="138" y1="62" x2="160" y2="62" class="mm-brick"/><line x1="138" y1="88" x2="160" y2="88" class="mm-brick"/><line x1="138" y1="114" x2="160" y2="114" class="mm-brick"/></g>';
      s += '<polyline points="132,104 116,128 100,100 84,134 68,98 52,138" class="mm-out mm-jag"/><text x="92" y="160" text-anchor="middle" class="mm-l mm-out">bounces back louder</text>';
      s += '<path d="M134 86 Q 150 68 166 86" class="mm-in mm-wave2"/><path d="M172 54 C 202 54 202 118 172 118" class="mm-in mm-recv"/><text x="182" y="140" text-anchor="middle" class="mm-l mm-in">listen</text>';
      s += '<line x1="200" y1="72" x2="236" y2="44" class="mm-in mm-tie"/><line x1="202" y1="86" x2="236" y2="86" class="mm-in mm-tie"/><line x1="200" y1="100" x2="236" y2="128" class="mm-in mm-tie"/>';
      return s + pill(240, 32, 104, "boundaries", "#d9a441", "", 0.3) + pill(240, 75, 104, "rest", "#5f9e8f", "", 0.42) + pill(240, 118, 104, "respect", "#c4472c", "", 0.54);
    },
    brace: function () {
      var s = '<path d="M14 92 Q 38 72 62 92 T 110 92" class="mm-gold"/><text x="60" y="66" text-anchor="middle" class="mm-l">joy, love</text>';
      s += '<g class="mm-out mm-dam"><polygon points="120,40 136,52 120,64 136,76 120,88 136,100 120,112 136,124 120,136 146,136 146,40" class="mm-damp"/></g><text x="133" y="158" text-anchor="middle" class="mm-l mm-out">waiting for it to end</text>';
      s += '<path d="M110 92 Q 150 70 190 92 T 252 96" class="mm-in mm-gold2"/>';
      s += '<path d="M262 56 L272 136 C 272 146 330 146 330 136 L340 56 Z" class="mm-vessel"/><g class="mm-fillw"><path d="M267 92 L273 134 C 273 141 329 141 329 134 L335 92 Z" class="mm-fill"/></g>';
      return s + '<text x="301" y="160" text-anchor="middle" class="mm-l mm-in">letting it land</text>';
    },
    dignity: function () {
      var s = '<g class="mm-out mm-tang"><path d="M30 120 C 60 40 120 140 170 50"/><path d="M40 60 C 100 110 70 140 180 120"/><path d="M26 92 C 100 76 130 40 160 140"/></g><text x="100" y="160" text-anchor="middle" class="mm-l mm-out">pulled every way</text>';
      s += '<g class="mm-in mm-comp"><circle cx="150" cy="86" r="46" class="mm-compc"/><text x="150" y="34" text-anchor="middle" class="mm-l">Safety</text><text x="150" y="146" text-anchor="middle" class="mm-l">Fairness</text><text x="96" y="90" text-anchor="end" class="mm-l">Identity</text><text x="204" y="90" class="mm-l">Inclusion</text></g>';
      s += '<g class="mm-needle"><line x1="150" y1="86" x2="150" y2="48" class="mm-nd"/><circle cx="150" cy="86" r="5" class="mm-ndc"/></g>';
      s += '<g class="mm-in" style="transition-delay:.5s"><line x1="186" y1="112" x2="238" y2="128" class="mm-tie"/><rect x="240" y="110" width="106" height="40" rx="9" class="mm-sent"/><text x="293" y="128" text-anchor="middle" class="mm-t w s">one clear</text><text x="293" y="142" text-anchor="middle" class="mm-t w s">sentence</text></g>';
      return s;
    }
  };

  /* part 38: the eighteen Grow turns. Grey = where it narrows; the turn's colour (--c) = where it grows. */
  function L(x, y, t, cls, a) { return '<text x="' + x + '" y="' + y + '"' + (a ? ' text-anchor="' + a + '"' : "") + ' class="mm-l ' + (cls || "") + '">' + e(t) + "</text>"; }
  function W(x, y, t, cls, a) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || "middle") + '" class="mm-t ' + (cls || "") + '">' + e(t) + "</text>"; }
  D.autonomy = function () {
    var s = '<g class="mm-out"><line x1="110" y1="26" x2="250" y2="26" class="gm-g"/>' + [140, 180, 220].map(function (x) { return '<line x1="' + x + '" y1="26" x2="' + x + '" y2="86" class="gm-g gm-dash"/>'; }).join("") + "</g>";
    s += '<g class="gm-mv gm-fall mm-out"><rect x="122" y="86" width="116" height="40" rx="8" class="gm-gf"/>' + W(180, 111, "shoulds and guilt") + "</g>";
    s += '<g class="mm-in"><circle cx="180" cy="92" r="44" class="gm-cf"/>' + W(180, 44, "N", "s") + "</g>";
    s += '<g class="gm-rot mm-in"><polygon points="180,54 188,92 180,130 172,92" class="gm-solid" opacity=".25"/><polygon points="180,54 186,92 174,92" class="gm-gold"/><circle cx="180" cy="92" r="4" style="fill:var(--ink)"/></g>';
    return s + L(180, 160, "pulled from outside", "mm-out", "middle") + L(180, 160, "a reason of my own", "mm-in", "middle");
  };
  D.competence = function () {
    var s = '<g class="mm-out"><polygon points="142,148 218,148 204,76 156,76" class="gm-gf"/><polyline points="174,76 184,100 168,120 188,148" fill="none" stroke="#c4472c" stroke-width="2"/><circle cx="180" cy="58" r="14" class="gm-gf"/></g>';
    s += [16, 32, 48].map(function (r, i) { return '<circle cx="180" cy="94" r="' + r + '" class="gm-c gm-pop mm-in" style="transition-delay:' + (0.2 + i * 0.25) + 's"/>'; }).join("") + '<circle cx="180" cy="94" r="5" class="gm-gold mm-in"/>';
    return s + L(180, 164, "one slip threatens worth", "mm-out", "middle") + L(180, 164, "skill that grows ring by ring", "mm-in", "middle");
  };
  D.relate = function () {
    var s = '<g class="mm-out"><rect x="96" y="60" width="62" height="64" rx="8" class="gm-gf"/><rect x="202" y="60" width="62" height="64" rx="8" class="gm-gf"/><line x1="158" y1="92" x2="202" y2="92" class="gm-g gm-dash"/>' + W(127, 96, "role") + W(233, 96, "role") + "</g>";
    s += '<g class="mm-in"><circle cx="150" cy="92" r="42" class="gm-cf gm-mv gm-l"/><circle cx="210" cy="92" r="42" class="gm-mv gm-r" style="fill:color-mix(in srgb,#d9a441 24%,var(--paper));stroke:#b0874a;stroke-width:2"/></g>';
    return s + L(180, 162, "two masks, connecting", "mm-out", "middle") + L(180, 162, "two people, known", "mm-in", "middle");
  };
  D.gift = function () {
    var s = '<g class="gm-mv gm-tight"><path d="M90 132 Q180 4 270 132" class="gm-g" style="stroke-width:3.4"/><line x1="90" y1="132" x2="270" y2="132" stroke="#c4472c" stroke-width="2" stroke-dasharray="3 2"/></g>';
    s += '<g class="mm-in"><path d="M90 132 Q180 62 270 132" class="gm-c" style="stroke-width:3.6"/><line x1="90" y1="132" x2="270" y2="132" class="gm-g" style="stroke-width:1.4"/><circle cx="180" cy="97" r="7" class="gm-gold gm-pop"/></g>';
    return s + L(180, 158, "a gift pulled too tight", "mm-out", "middle") + L(180, 158, "strength held with poise", "mm-in", "middle");
  };
  D.root = function () {
    var s = '<line x1="70" y1="104" x2="290" y2="104" class="gm-g" style="stroke-width:1.6"/>';
    s += '<g class="gm-mv gm-tip"><line x1="160" y1="104" x2="186" y2="14" class="gm-g"/><line x1="190" y1="104" x2="216" y2="14" class="gm-g"/>' + [86, 64, 42].map(function (y, i) { var d = (104 - y) * 26 / 90; return '<line x1="' + (160 + d).toFixed(0) + '" y1="' + y + '" x2="' + (190 + d).toFixed(0) + '" y2="' + y + '" class="gm-g"/>'; }).join("") + "</g>";
    s += '<g class="mm-in"><line x1="180" y1="56" x2="180" y2="104" class="gm-c" style="stroke-width:4"/><circle cx="180" cy="46" r="14" class="gm-cf"/><path d="M180 104 C 170 126 140 138 110 150 M180 104 C 180 128 180 146 180 160 M180 104 C 190 126 220 138 250 150" class="gm-goldl gm-draw"/></g>';
    return s + L(180, 30, "reaching up, nothing under it", "mm-out", "middle") + L(296, 140, "deep roots", "mm-in", "end");
  };
  D.vitality = function () {
    var s = '<g class="mm-out">' + [118, 167, 216].map(function (x) { return '<rect x="' + x + '" y="40" width="26" height="26" rx="4" class="gm-gf"/><polyline points="' + (x + 6) + ',53 ' + (x + 12) + ',59 ' + (x + 21) + ',46" fill="none" stroke="#565b61" stroke-width="2"/>'; }).join("") + '<rect x="128" y="92" width="104" height="18" rx="9" class="gm-g" style="stroke-width:1.6"/><rect x="131" y="95" width="18" height="12" rx="6" fill="#c4472c"/></g>';
    s += '<g class="mm-in"><path d="M110 136 Q180 120 250 136" class="gm-c"/><path d="M180 128 C 180 92 156 74 136 66 M180 128 C 180 84 180 60 180 46 M180 128 C 180 92 204 74 224 66" class="gm-goldl gm-draw"/></g>';
    return s + L(180, 160, "done, yet depleted", "mm-out", "middle") + L(180, 160, "a spring that refills", "mm-in", "middle");
  };
  D.lens = function () {
    var s = '<path d="M150 92 Q180 70 210 92 Q180 114 150 92 Z" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.8"/><circle cx="180" cy="92" r="8" style="fill:var(--ink)"/>';
    s += '<g class="gm-mv gm-pane"><rect x="128" y="56" width="104" height="72" rx="8" style="fill:color-mix(in srgb,#6d7278 22%,transparent);stroke:#565b61;stroke-width:2.2"/></g>';
    s += '<g class="mm-in">' + W(300, 96, "one lens", "s") + '<line x1="196" y1="92" x2="244" y2="92" class="gm-c gm-dash" style="stroke-width:1.8"/></g>';
    return s + L(180, 152, "looking through it, fused", "mm-out", "middle") + L(180, 152, "held out where you can see it", "mm-in", "middle");
  };
  D.brake = function () {
    var s = '<g class="mm-out"><line x1="80" y1="88" x2="166" y2="88" stroke="#5f9e8f" stroke-width="4"/><polygon points="164,80 178,88 164,96" fill="#5f9e8f"/><line x1="280" y1="88" x2="194" y2="88" class="gm-g" style="stroke-width:4"/><polygon points="196,80 182,88 196,96" fill="#565b61"/></g>';
    s += '<g class="mm-in"><rect x="62" y="64" width="112" height="48" rx="10" class="gm-pop" style="fill:color-mix(in srgb,#5f9e8f 18%,var(--paper));stroke:#5f9e8f;stroke-width:1.8"/>' + W(118, 85, "the change", "s") + W(118, 99, "I want", "s") + '<rect x="186" y="64" width="112" height="48" rx="10" class="gm-cf gm-pop"/>' + W(242, 85, "the safety I'm", "s") + W(242, 99, "also keeping", "s") + "</g>";
    return s + L(180, 140, "gas and brake: stuck, and self-blame", "mm-out", "middle") + L(180, 140, "both aims on the table", "mm-in", "middle");
  };
  D.law = function () {
    var s = '<g class="gm-mv gm-tab"><path d="M134 30 L226 30 L234 140 L126 140 Z" class="gm-gf" style="stroke-width:2.4"/>' + [60, 82, 104].map(function (y, i) { return '<line x1="148" y1="' + y + '" x2="' + (212 - i * 8) + '" y2="' + y + '" class="gm-g"/>'; }).join("") + "</g>";
    s += '<g class="mm-in"><circle cx="180" cy="86" r="46" class="gm-cf gm-dash gm-pop"/><text x="180" y="100" text-anchor="middle" style="font:36px Georgia,serif;fill:var(--c)">?</text></g>';
    return s + L(180, 160, "carved in stone", "mm-out", "middle") + L(180, 160, "is this always true?", "mm-in", "middle");
  };
  D.aim = function () {
    var s = '<circle cx="104" cy="92" r="12" style="fill:var(--paper);stroke:var(--ink);stroke-width:2"/>';
    s += '<g class="mm-out"><circle cx="40" cy="92" r="18" fill="#5a6975"/><line x1="58" y1="92" x2="92" y2="92" class="gm-g gm-dash" style="stroke-width:3"/></g>';
    s += '<g class="mm-in"><path d="M120 92 Q 200 40 284 88" class="gm-c gm-draw" style="stroke-width:3.4"/><circle cx="300" cy="92" r="11" class="gm-gold gm-pop"/></g>';
    return s + L(60, 136, "tied to old causes", "mm-out") + L(180, 140, "a braver way to the same aim", "mm-in", "middle");
  };
  D.both = function () {
    var s = '<g class="mm-out"><rect x="96" y="62" width="64" height="54" rx="6" class="gm-gf"/><rect x="200" y="62" width="64" height="54" rx="6" class="gm-gf"/><line x1="180" y1="48" x2="180" y2="130" stroke="#c4472c" stroke-width="3"/>' + W(128, 93, "A") + W(232, 93, "B") + "</g>";
    s += '<g class="mm-in"><ellipse cx="180" cy="89" rx="96" ry="52" class="gm-cf gm-pop"/><circle cx="152" cy="89" r="26" style="fill:color-mix(in srgb,#5f9e8f 30%,transparent);stroke:#5f9e8f;stroke-width:1.8"/><circle cx="208" cy="89" r="26" style="fill:color-mix(in srgb,#d9a441 30%,transparent);stroke:#b0874a;stroke-width:1.8"/>' + W(146, 93, "A") + W(214, 93, "B") + "</g>";
    return s + L(180, 160, "either this or that", "mm-out", "middle") + L(180, 160, "a wider container holds both", "mm-in", "middle");
  };
  D.experiment = function () {
    var s = '<line x1="70" y1="132" x2="290" y2="132" class="gm-g" style="stroke-width:1.6"/>';
    s += '<g class="mm-out"><ellipse cx="180" cy="66" rx="62" ry="30" class="gm-gf gm-dash"/>' + W(180, 70, "only in theory", "s") + "</g>";
    s += '<g class="mm-in"><ellipse cx="130" cy="124" rx="24" ry="9" class="gm-cf"/><ellipse cx="200" cy="124" rx="24" ry="9" style="fill:color-mix(in srgb,#d9a441 35%,var(--paper));stroke:#b0874a;stroke-width:2"/><ellipse cx="270" cy="124" rx="24" ry="9" class="gm-cf gm-dash"/><path d="M130 112 Q 165 70 200 110" class="gm-c gm-draw"/></g>';
    return s + L(180, 160, "lives in the head", "mm-out", "middle") + L(180, 160, "one low-stakes test in real life", "mm-in", "middle");
  };
  D.tasks = function () {
    var s = '<g class="mm-out"><path d="M100 96 C 140 42 220 150 262 82 C 226 40 136 150 108 112" class="gm-g"/></g>';
    s += '<g class="mm-in"><rect x="70" y="62" width="100" height="56" rx="10" class="gm-cf gm-pop"/>' + W(120, 95, "my task") + '<line x1="180" y1="52" x2="180" y2="128" class="gm-goldl gm-dash" style="stroke-width:2"/><rect x="190" y="62" width="100" height="56" rx="10" class="gm-pop" style="fill:color-mix(in srgb,#5f9e8f 18%,var(--paper));stroke:#5f9e8f;stroke-width:2"/>' + W(240, 95, "their task") + "</g>";
    return s + L(180, 156, "my move and their reaction, knotted", "mm-out", "middle") + L(180, 156, "two clear lanes", "mm-in", "middle");
  };
  D.equality = function () {
    var s = '<g class="mm-out"><line x1="180" y1="26" x2="180" y2="150" class="gm-g"/>' + L(204, 44, "above") + L(204, 146, "below") + "</g>";
    s += '<line x1="80" y1="104" x2="280" y2="104" class="gm-c mm-in" style="stroke-width:2.6"/>';
    s += '<circle cx="180" cy="38" r="13" class="gm-cf gm-mv gm-up"/><circle cx="180" cy="142" r="13" class="gm-mv gm-dn" style="fill:color-mix(in srgb,#5f9e8f 22%,var(--paper));stroke:#5f9e8f;stroke-width:2"/>';
    return s + L(180, 140, "different, not better", "mm-in", "middle");
  };
  D.imperfect = function () {
    var s = '<g class="mm-out"><rect x="124" y="40" width="112" height="88" rx="4" class="gm-gf" style="stroke-width:3"/><rect x="138" y="54" width="84" height="60" rx="2" class="gm-g gm-dash" style="stroke-width:1.4"/>' + W(180, 88, "never ready", "s") + "</g>";
    s += '<g class="mm-in"><path d="M112 128 C 120 74 186 54 224 82 C 252 102 236 136 186 134" class="gm-c gm-draw"/><circle cx="180" cy="98" r="5" class="gm-gold gm-pop"/></g>';
    return s + L(180, 160, "polishing behind a locked frame", "mm-out", "middle") + L(180, 160, "unfinished, visible, moving", "mm-in", "middle");
  };
  D.agency = function () {
    var s = '<circle cx="86" cy="134" r="8" style="fill:var(--ink)"/>';
    s += '<g class="mm-out"><path d="M70 144 L130 144 L130 30 L290 30" class="gm-g" style="stroke-width:3"/>' + L(210, 90, "too steep", "", "middle") + "</g>";
    s += '<g class="mm-in"><polyline points="70,144 116,144 116,118 162,118 162,92 208,92 208,66 254,66 254,40 290,40" class="gm-c gm-draw"/></g>';
    return s + L(180, 164, "a ten-minute step I'm sure of", "mm-in", "middle");
  };
  D.contribution = function () {
    var s = '<g class="mm-out"><circle cx="180" cy="88" r="40" class="gm-gf"/><path d="M160 72 A 22 22 0 1 1 160 104" class="gm-g"/></g>';
    s += '<g class="mm-in"><circle cx="180" cy="88" r="15" class="gm-gold"/><g class="gm-pop">' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { var r = a * Math.PI / 180; return '<line x1="' + (180 + 24 * Math.cos(r)).toFixed(1) + '" y1="' + (88 + 24 * Math.sin(r)).toFixed(1) + '" x2="' + (180 + 50 * Math.cos(r)).toFixed(1) + '" y2="' + (88 + 50 * Math.sin(r)).toFixed(1) + '" class="gm-c" style="stroke-width:2.4"/>'; }).join("") + "</g></g>";
    return s + L(180, 160, "the spotlight stuck on me", "mm-out", "middle") + L(180, 160, "warmth turned outward", "mm-in", "middle");
  };
  D.today = function () {
    var s = '<line x1="40" y1="120" x2="320" y2="120" class="gm-g" style="stroke-width:1.4"/>';
    s += '<g class="gm-mv gm-far"><circle cx="290" cy="52" r="14" class="gm-g gm-dash"/><line x1="70" y1="112" x2="272" y2="60" class="gm-g gm-dash" style="stroke-width:1.6"/></g>';
    s += '<g class="mm-in"><circle cx="110" cy="112" r="30" class="gm-cf gm-pop"/><circle cx="110" cy="112" r="9" class="gm-solid gm-pop"/></g>';
    return s + L(250, 150, "always later", "mm-out", "middle") + L(110, 162, "here, today", "mm-in", "middle");
  };
  var MEM = {};
  R.mfmeta = {
    html: function (id) {
      var x = it(id); if (!x || !D[id]) return "";
      var on = !!MEM[id];
      return '<figure class="vz mm mm-' + id + '" data-vz="mfmeta" data-arg="' + e(id) + '" data-s="' + (on ? 1 : 0) + '"' + (x.c ? ' style="--c:' + x.c + '"' : "") + '><svg viewBox="0 0 360 170" class="vz-svg" role="button" tabindex="0" aria-pressed="' + on + '" aria-label="' + e(x.metaT + ". " + x.metaCap + " Press to make the turn.") + '"><rect width="360" height="170" class="mm-bg"/>' + D[id]() + '</svg><figcaption class="mm-cap"><span>' + e(x.metaCap) + '</span><button type="button" class="mm-btn" aria-pressed="' + on + '">' + (on ? (x.c ? "Back to where it narrows" : "Back to where it held") : "Make the turn") + "</button></figcaption></figure>";
    },
    mount: function (f, id) {
      var sv = f.querySelector("svg"), bt = f.querySelector(".mm-btn");
      var gx = it(id), back = gx && gx.c ? "Back to where it narrows" : "Back to where it held";
      function set(v) { MEM[id] = v; f.setAttribute("data-s", v ? "1" : "0"); sv.setAttribute("aria-pressed", String(v)); bt.setAttribute("aria-pressed", String(v)); bt.textContent = v ? back : "Make the turn"; }
      function tog() { set(!MEM[id]); }
      sv.addEventListener("click", tog); bt.addEventListener("click", tog);
      /* Enter/Space on the role=button svg is turned into a click by the shared viz key handler */
    }
  };
})();

/* PsyDev, part 37: Gilbert's three systems as the outer doll of Process (balance check) and on stage pages.
   Studio primitives: balance (a trade-off you set) + card-grow (circles grow with the sliders) + two-faces (compare a stage's shape).
   Memory only; the UI hears "psydev:sys" to save the balance with an entry. */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e;
  function X() { return V.ctx ? V.ctx() : null; }
  function S() { return X().C.sys; }
  var ORD = ["diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"];
  var KC = { diplomat: "kurenai", expert: "kaki", achiever: "yamabuki", pluralist: "matsuba", strategist: "ruri", "construct-aware": "kon", unitive: "fuji" };
  var MEM = { d: 50, s: 50, t: 40, touched: false, preset: "", cmp: "", view: "", info: "", tender: "" };
  var POS = { d: [176, 154], s: [284, 154], t: [230, 258] };
  function rad(v) { return 34 + v / 100 * 84; }
  function word(v) { var W = S().words; return W[v < 25 ? 0 : v < 45 ? 1 : v < 62 ? 2 : v < 80 ? 3 : 4]; }
  function evalSig(d, s, t) {
    if (t >= 55 && d >= 55) return "tangled";
    if (d < 35 && s < 35) return "depleted";
    if (t >= 65 && s < 45) return "steering";
    if (t >= 45) return "signal";
    if (t <= 45 && d >= 45 && s >= 45) return "calm";
    if (s >= 55 && d < 45) return "quiet";
    return "striving";
  }
  function sname(id) { var g = H.stage(id); return g ? H.txt(g.name) : id; }
  function venn(cls, vals, cmp) {
    var s = '<svg viewBox="52 32 356 350" class="vz-svg ' + cls + '" role="img" aria-label="Three circles: drive, soothing and threat, sized by how loud each is">';
    ["d", "s", "t"].forEach(function (k) { s += '<circle class="ts-c ts-' + k + '" data-k="' + k + '" cx="' + POS[k][0] + '" cy="' + POS[k][1] + '" r="' + rad(vals[k]).toFixed(1) + '"/>'; });
    if (cmp) ["d", "s", "t"].forEach(function (k) { s += '<circle class="ts-o ts-' + k + '" cx="' + POS[k][0] + '" cy="' + POS[k][1] + '" r="' + rad(cmp[k]).toFixed(1) + '"/>'; });
    if (cmp && cmp.ring) s += '<circle class="ts-ring" cx="' + POS.s[0] + '" cy="' + POS.s[1] + '" r="' + (rad(cmp.s) + 16).toFixed(1) + '"/>';
    return s;
  }
  function labels(vals, live) {
    var N = S().names, s = "";
    var L = { d: [152 - (vals.d - 50) * 0.28, 142 - (vals.d - 50) * 0.16], s: [308 + (vals.s - 50) * 0.28, 142 - (vals.s - 50) * 0.16], t: [230, 276 + (vals.t - 30) * 0.32] };
    ["d", "s", "t"].forEach(function (k) { s += '<g class="ts-lb' + (live ? " ts-tap" : "") + '" data-k="' + k + '"' + (live ? ' role="button" tabindex="0" aria-label="About ' + e(N[k]) + '"' : "") + '><text x="' + L[k][0].toFixed(1) + '" y="' + L[k][1].toFixed(1) + '" text-anchor="middle" class="ts-lt ts-' + k + 't">' + e(N[k]) + "</text></g>"; });
    return s;
  }
  function sigDots(sg) { var r = function (v) { return (4 + v / 100 * 10).toFixed(1); }; return '<svg width="78" height="32" viewBox="0 0 78 32" aria-hidden="true"><circle cx="14" cy="16" r="' + r(sg.t) + '" class="ts-t"/><circle cx="37" cy="16" r="' + r(sg.d) + '" class="ts-d"/><circle cx="62" cy="16" r="' + r(sg.s) + '" class="ts-s"/></svg>'; }
  function tabBox(k, rd) {
    var T = S().tabs[k], rec = rd && rd.rec === k;
    return '<div class="ts-rec ts-rb-' + k + '"><div class="ts-rtop"><b>' + e(T.t) + '</b><span class="ts-tag' + (rec ? "" : " pv") + '">' + (rec ? "Fits best" : "Preview") + '</span></div><p class="ts-dom">' + e(T.dom) + '</p>' + (rd ? '<p class="ts-pr">' + e(rd.p[k]) + "</p>" : "") + '<button type="button" class="ui-primary ts-open" data-act="sysOpen" data-v="' + k + '">Open ' + e(T.t) + "</button></div>";
  }
  function fitHTML() {
    var Sx = S(), key = evalSig(MEM.d, MEM.s, MEM.t), rd = MEM.touched ? Sx.read[key] : null, view = MEM.view || (rd ? rd.rec : "be");
    var h = '<div class="ts-fhead"><p class="ui-eyebrow" style="margin:0">' + e(Sx.fitH) + "</p>" + (rd ? '<span class="ts-badge ts-b' + rd.theme + '">' + e(rd.badge) + "</span>" : "") + "</div>";
    h += rd ? '<h3 class="ts-title">' + e(rd.title) + '</h3><p class="ts-refl">' + e(rd.refl) + "</p>" : '<p class="ts-refl">' + e(Sx.untouched) + "</p>";
    h += tabBox(view, rd);
    h += '<div class="ts-strip" role="group" aria-label="Preview each practice">' + ["be", "map", "act"].map(function (k) { var T = Sx.tabs[k]; return '<button type="button" class="ts-mini" data-v="' + k + '" aria-pressed="' + (view === k) + '"><b>' + e(T.t) + "</b><small>" + e(T.sub) + "</small>" + (rd && rd.rec === k ? '<i>fits best</i>' : "") + "</button>"; }).join("") + "</div>";
    return h + '<p class="ui-note" style="margin:8px 0 0">' + e(Sx.fitNote) + "</p>";
  }
  function infoHTML() {
    var Sx = S(), k = MEM.info; if (!k) return '<p class="ui-muted ts-ihint">' + e(Sx.sysIntro) + "</p>";
    var y = Sx.systems[k], L = Sx.sysLabels;
    return '<div class="ts-sys ts-sys-' + k + '"><div class="ts-sh"><b>' + e(y.n) + '</b><span>' + e(y.chip) + '</span></div><dl>' + [[L[0], y.job], [L[1], y.body], [L[2], y.big], [L[3], y.light]].map(function (r) { return "<dt>" + e(r[0]) + "</dt><dd>" + e(r[1]) + "</dd>"; }).join("") + '</dl><button type="button" class="ui-link ts-ix">Close</button></div>';
  }
  function tenderHTML() {
    var T = S().tender, p = MEM.tender && T.parts[MEM.tender];
    return '<p>' + e(T.x) + '</p><svg viewBox="0 0 420 204" class="vz-svg ts-tend" role="group" aria-label="Tender and fierce compassion"><circle cx="150" cy="100" r="76" class="ts-s ts-tp" data-p="tender" role="button" tabindex="0" aria-label="Tender compassion"/><circle cx="268" cy="100" r="76" class="ts-d ts-tp" data-p="drive" role="button" tabindex="0" aria-label="Drive"/><path d="M209 52.1 A 76 76 0 0 1 209 147.9 A 76 76 0 0 1 209 52.1 Z" class="ts-tp ts-fz" data-p="fierce" role="button" tabindex="0" aria-label="Fierce compassion"/><text x="112" y="104" text-anchor="middle" class="ts-lt ts-st">Tender</text><text x="209" y="105" text-anchor="middle" class="ts-lt">Fierce</text><text x="209" y="196" text-anchor="middle" class="ts-l2">the overlap: calm commitment</text><text x="306" y="104" text-anchor="middle" class="ts-lt ts-dt">Drive</text></svg><div class="ts-tout" aria-live="polite">' + (p ? "<b>" + e(p[0]) + "</b><p>" + e(p[1]) + "</p>" : '<p class="ui-muted">' + e(T.hint) + "</p>") + '</div><p class="ui-note">' + e(T.src) + "</p>";
  }
  R.tsys = {
    html: function (arg) {
      var Sx = S(), m = String(arg || "").match(/^cmp:([a-z-]+)/); if (m && Sx.sig[m[1]]) MEM.cmp = m[1];
      var cmp = MEM.cmp ? Sx.sig[MEM.cmp] : null, N = Sx.names;
      var left = '<div class="ts-card ts-left"><div class="ts-stage">' + venn("ts-venn", MEM, cmp) + labels(MEM, true) + '<text x="230" y="200" class="ts-cue ts-c1"></text><text x="230" y="222" class="ts-cue ts-c2"></text></svg><div class="ts-cap"><span class="ts-side"></span>' + (cmp ? '<span class="ts-cmpn">outline: ' + e(sname(MEM.cmp)) + ' <button type="button" class="ui-link ts-cx">clear</button></span>' : "") + '</div></div><div class="ts-info" aria-live="polite">' + infoHTML() + "</div>";
      left += '<div class="ts-sliders">' + ["d", "s", "t"].map(function (k) { return '<div class="ts-row"><label for="ts-' + k + '" class="ts-name ts-' + k + 't"><i class="ts-sw ts-' + k + '"></i>' + e(N[k]) + ' <small>' + e(Sx.hints[k]) + '</small></label><span class="ts-val" data-k="' + k + '"><b>' + e(word(MEM[k])) + "</b> " + MEM[k] + '</span><input type="range" id="ts-' + k + '" class="ts-rng ts-r' + k + '" data-k="' + k + '" min="10" max="100" value="' + MEM[k] + '" aria-valuetext="' + e(word(MEM[k])) + '"></div>'; }).join("") + "</div>";
      left += '<p class="ts-ph">' + e(Sx.presetsH) + '</p><div class="ts-presets">' + Sx.presets.map(function (p) { return '<button type="button" class="ts-pre" data-p="' + p[0] + '" aria-pressed="' + (MEM.preset === p[0]) + '">' + e(p[1]) + "</button>"; }).join("") + "</div></div>";
      var right = '<div class="ts-card ts-fit" aria-live="polite">' + fitHTML() + "</div>";
      right += '<div class="ts-card ts-sigs"><p class="ui-eyebrow">' + e(Sx.sigH) + '</p><p class="ui-muted">' + e(Sx.sigSub) + '</p><div class="ts-slist">' + ORD.map(function (id) { var sg = Sx.sig[id]; return '<button type="button" class="ts-srow" data-s="' + id + '" aria-pressed="' + (MEM.cmp === id) + '"><span class="ts-sn" style="color:var(--k-' + KC[id] + ')">' + e(sname(id)) + "</span>" + sigDots(sg) + '<span class="ts-sd">' + e(sg.c) + "</span></button>"; }).join("") + '</div><p class="ui-note">' + e(Sx.sigNote) + "</p></div>";
      var straight = '<p class="ts-straight">' + e(Sx.straight) + ": " + ["be", "map", "act"].map(function (k) { return '<button type="button" class="ui-link" data-act="sysOpen" data-v="' + k + '" data-plain="1">' + e(Sx.tabs[k].t) + "</button>"; }).join(" · ") + "</p>";
      var folds = '<details class="ui-details ts-fold"><summary>' + e(Sx.tender.h) + '</summary><div class="ts-tbox">' + tenderHTML() + '</div></details><details class="ui-details ts-fold"><summary>' + e(Sx.bridgeH) + '</summary><div class="ts-br">' + Sx.bridge.map(function (b) { return '<div class="ts-bri ts-rb-' + b[0] + '"><b>' + e(Sx.tabs[b[0]].t) + "</b><p><small>When</small>" + e(b[1]) + "</p><p><small>Its job</small>" + e(b[2]) + '</p><p class="ui-note">' + e(b[3]) + "</p></div>"; }).join("") + "</div></details>";
      return '<div class="tsys" data-vz="tsys" data-arg=""><p class="ts-lead">' + e(Sx.lead) + '</p><div class="ts-grid"><div>' + left + "</div><div>" + right + "</div></div>" + straight + folds + "</div>";
    },
    mount: function (f) {
      var Sx = S();
      function paint() {
        var cmp = MEM.cmp ? Sx.sig[MEM.cmp] : null, key = evalSig(MEM.d, MEM.s, MEM.t), rd = Sx.read[key];
        ["d", "s", "t"].forEach(function (k) { var c = f.querySelector(".ts-venn .ts-c.ts-" + k); if (c) c.setAttribute("r", rad(MEM[k]).toFixed(1)); var v = f.querySelector('.ts-val[data-k="' + k + '"]'); if (v) v.innerHTML = "<b>" + e(word(MEM[k])) + "</b> " + MEM[k]; var r = f.querySelector('.ts-rng[data-k="' + k + '"]'); if (r) { if (+r.value !== MEM[k]) r.value = MEM[k]; r.setAttribute("aria-valuetext", word(MEM[k])); } });
        var L = { d: [152 - (MEM.d - 50) * 0.28, 142 - (MEM.d - 50) * 0.16], s: [308 + (MEM.s - 50) * 0.28, 142 - (MEM.s - 50) * 0.16], t: [230, 276 + (MEM.t - 30) * 0.32] };
        ["d", "s", "t"].forEach(function (k) { var t = f.querySelector('.ts-lb[data-k="' + k + '"] text'); if (t) { t.setAttribute("x", L[k][0].toFixed(1)); t.setAttribute("y", L[k][1].toFixed(1)); } });
        f.querySelector(".ts-c1").textContent = MEM.touched ? rd.c[0] : ""; f.querySelector(".ts-c2").textContent = MEM.touched ? rd.c[1] : "";
        f.querySelector(".ts-side").textContent = MEM.touched ? rd.side : Sx.untouched;
        f.querySelector(".ts-fit").innerHTML = fitHTML(); wireFit();
        f.querySelectorAll(".ts-pre").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-p") === MEM.preset)); });
        try { document.dispatchEvent(new CustomEvent("psydev:sys", { detail: { d: MEM.d, s: MEM.s, t: MEM.t, touched: MEM.touched, key: key, title: rd.title, side: rd.side, rec: rd.rec, way: rd.way || "", words: ["d", "s", "t"].map(function (k) { return Sx.names[k] + " " + word(MEM[k]) + " " + MEM[k]; }).join(" · ") } })); } catch (x) {}
      }
      function wireFit() { f.querySelectorAll(".ts-mini").forEach(function (b) { b.addEventListener("click", function () { MEM.view = b.getAttribute("data-v"); f.querySelector(".ts-fit").innerHTML = fitHTML(); wireFit(); }); }); }
      function redrawCmp() { var host = f.querySelector(".ts-stage"); var cur = host.querySelector("svg"); var tmp = document.createElement("div"); tmp.innerHTML = venn("ts-venn", MEM, MEM.cmp ? Sx.sig[MEM.cmp] : null) + labels(MEM, true) + '<text x="230" y="200" class="ts-cue ts-c1"></text><text x="230" y="222" class="ts-cue ts-c2"></text></svg>'; host.replaceChild(tmp.firstChild, cur); var cap = host.querySelector(".ts-cap"); var n = cap.querySelector(".ts-cmpn"); if (n) n.remove(); if (MEM.cmp) { var sp = document.createElement("span"); sp.className = "ts-cmpn"; sp.innerHTML = "outline: " + e(sname(MEM.cmp)) + ' <button type="button" class="ui-link ts-cx">clear</button>'; cap.appendChild(sp); sp.querySelector(".ts-cx").addEventListener("click", function () { MEM.cmp = ""; redrawCmp(); syncRows(); }); } wireLabels(); paint(); }
      function syncRows() { f.querySelectorAll(".ts-srow").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-s") === MEM.cmp)); }); }
      function wireLabels() { f.querySelectorAll(".ts-venn .ts-c, .ts-lb.ts-tap").forEach(function (g) { g.addEventListener("click", function () { var k = g.getAttribute("data-k"); MEM.info = MEM.info === k ? "" : k; f.querySelector(".ts-info").innerHTML = infoHTML(); wireInfo(); }); }); }
      function wireInfo() { var x = f.querySelector(".ts-ix"); if (x) x.addEventListener("click", function () { MEM.info = ""; f.querySelector(".ts-info").innerHTML = infoHTML(); }); }
      f.querySelectorAll(".ts-rng").forEach(function (r) { r.addEventListener("input", function () { MEM[r.getAttribute("data-k")] = +r.value; MEM.touched = true; MEM.preset = ""; MEM.view = ""; paint(); }); });
      f.querySelectorAll(".ts-pre").forEach(function (b) { b.addEventListener("click", function () { var p = Sx.presets.filter(function (x) { return x[0] === b.getAttribute("data-p"); })[0]; MEM.d = p[2]; MEM.s = p[3]; MEM.t = p[4]; MEM.touched = true; MEM.preset = p[0]; MEM.view = ""; paint(); }); });
      f.querySelectorAll(".ts-srow").forEach(function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-s"); MEM.cmp = MEM.cmp === id ? "" : id; syncRows(); redrawCmp(); }); });
      var cx = f.querySelector(".ts-cx"); if (cx) cx.addEventListener("click", function () { MEM.cmp = ""; syncRows(); redrawCmp(); });
      f.querySelectorAll(".ts-tp").forEach(function (g) { g.addEventListener("click", function () { MEM.tender = g.getAttribute("data-p"); var T = Sx.tender, p = T.parts[MEM.tender]; f.querySelector(".ts-tout").innerHTML = "<b>" + e(p[0]) + "</b><p>" + e(p[1]) + "</p>"; f.querySelectorAll(".ts-tp").forEach(function (x) { x.classList.toggle("on", x === g); }); }); });
      wireLabels(); wireInfo(); wireFit(); paint();
    }
  };
  R.tsstage = {
    html: function (id) {
      var Sx = S(), sg = Sx.sig[id]; if (!sg) return "";
      var notes = (sg.notes || []).map(function (n) { return "<li>" + e(n) + "</li>"; }).join("");
      return '<figure class="vz tss" data-vz="tsstage" data-arg="' + e(id) + '">' + venn("ts-venn ts-stv", sg, null) + labels(sg, false) + (sg.ring ? '<circle class="ts-ring" cx="' + POS.s[0] + '" cy="' + POS.s[1] + '" r="' + (rad(sg.s) + 16).toFixed(1) + '"/>' : "") + '</svg><figcaption><p class="ts-scap">' + e(sg.c) + "</p>" + (notes ? '<ul class="ts-notes">' + notes + "</ul>" : "") + '<p class="ui-note">' + e(Sx.sigNote) + "</p></figcaption></figure>";
    },
    mount: function () {}
  };
})();

/* PsyDev, part 38: Grow's outer doll. The Ten Worlds as weather (ensō seals), a tender/fierce halo with two sliders,
   the eight stages meeting that weather, and a suggested tab with two turns. Studio primitives: balance + card-grow.
   Memory only; the UI hears "psydev:gw" (for the context bar and saving) and "psydev:gwlens" (Grow's lens). */
(function () {
  "use strict";
  var V = App.viz, H = V.h, R = V.reg, e = H.e;
  function X() { return V.ctx ? V.ctx() : null; }
  function G() { return X().C.grow; }
  var ORD = ["early", "diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"];
  var MEM = { w: "", t: 50, f: 50, wT: false, sT: false, preset: "", view: "" };
  document.addEventListener("psydev:gwreset", function () { MEM.w = ""; MEM.t = 50; MEM.f = 50; MEM.wT = false; MEM.sT = false; MEM.preset = ""; MEM.view = ""; });
  function word(v) { var Wd = G().words; return Wd[v < 25 ? 0 : v < 45 ? 1 : v < 62 ? 2 : v < 80 ? 3 : 4]; }
  function stance(t, f) { if (t < 40 && f < 40) return "critic"; if (t >= 55 && f < 45) return "sheltered"; if (t < 40 && f >= 55) return "bracing"; if (t >= 45 && f >= 45) return "calm"; if (t >= f) return "gather"; return "guarded"; }
  function route(w, t, f, sT) {
    var Z = G().zones[w], RT = G().routes, k;
    if (Z === "storm") k = t < 45 ? "stormLow" : "stormWarm";
    else if (Z === "ego") k = "ego";
    else if (Z === "craft") k = (t < 38 && f >= 60) ? "craftCritic" : "craft";
    else k = f < 35 ? "expLow" : "exp";
    var r = RT[k], note = r.note || "";
    if (k === "ego" && !(sT && t < 38)) note = "";
    return { key: k, tab: r.tab, badge: r.badge, title: r.title, why: r.why, note: note, turns: (r.turnsBy && r.turnsBy[w]) || r.turns, storm: Z === "storm" };
  }
  function wname(id) { var w = H.world(id); return w ? H.txt(w.name) : id; }
  function sname(id) { if (id === "early") return "Early self"; var s = H.stage(id); return s ? H.txt(s.name) : id; }
  function lens() { var x = X(); return (x.lens && x.lens()) || ""; }
  function turn(id) { var T = G().tabs, all = T.ripen.pv.list.concat(T.frame.pv.list, T.step.pv.list); return all.filter(function (x) { return x.id === id; })[0]; }
  function haloSvg() {
    var s = '<svg viewBox="0 0 380 270" class="gw-hsvg" role="img" aria-label="Two rings, tender warmth and fierce courage, sized by the sliders, around the world you chose"><defs><radialGradient id="gw-gt" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#C59B4E" stop-opacity=".18"/><stop offset="65%" stop-color="#7C9A7A" stop-opacity=".3"/><stop offset="100%" stop-color="#7C9A7A" stop-opacity=".05"/></radialGradient><radialGradient id="gw-gf" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#B86B52" stop-opacity=".16"/><stop offset="65%" stop-color="#4F6882" stop-opacity=".28"/><stop offset="100%" stop-color="#4F6882" stop-opacity=".05"/></radialGradient><clipPath id="gw-clip"><circle cx="190" cy="135" r="44"/></clipPath></defs>';
    s += '<circle class="gw-ring gw-rt0" cx="164" cy="135" r="87" fill="url(#gw-gt)" stroke="#7C9A7A" stroke-width="2.2"/><circle class="gw-ring gw-rf0" cx="216" cy="135" r="87" fill="url(#gw-gf)" stroke="#4F6882" stroke-width="2.2"/>';
    s += '<text x="20" y="24" class="gw-hl t">' + e(G().haloL[0].toUpperCase()) + '</text><text x="360" y="24" text-anchor="end" class="gw-hl f">' + e(G().haloL[1].toUpperCase()) + "</text>";
    s += '<circle cx="190" cy="135" r="46" class="gw-cc"/><g class="gw-cimg"></g>';
    return s + "</svg>";
  }
  function centre() { return MEM.w ? '<image href="img/w-' + e(MEM.w) + '.webp" x="146" y="91" width="88" height="88" clip-path="url(#gw-clip)" preserveAspectRatio="xMidYMid slice"/>' : '<text x="190" y="131" text-anchor="middle" class="gw-ph0">tap the</text><text x="190" y="149" text-anchor="middle" class="gw-ph0">weather</text>'; }
  function band() {
    var Ws = X().C.worlds, Gp = G().groups;
    function btn(w) { return '<button type="button" class="gw-w" data-w="' + w.id + '" aria-pressed="' + (MEM.w === w.id) + '"><img src="img/w-' + w.id + '.webp" alt="" loading="lazy" decoding="async"><span>' + e(H.txt(w.name)) + "</span></button>"; }
    return '<div class="ts-card gw-band"><div class="gw-groups"><div><p class="gw-gl">' + e(Gp.six) + '</p><div class="gw-row" role="group" aria-label="' + e(Gp.six) + '">' + Ws.filter(function (w) { return w.group === "six"; }).map(btn).join("") + '</div></div><div><p class="gw-gl">' + e(Gp.noble) + '</p><div class="gw-row n4" role="group" aria-label="' + e(Gp.noble) + '">' + Ws.filter(function (w) { return w.group !== "six"; }).map(btn).join("") + "</div></div></div></div>";
  }
  function tabBox(k, rt) {
    var T = G().tabs[k], rec = rt && rt.tab === k, p1 = rec ? rt.turns[0] : T.pv.list[0].id;
    var h = '<div class="ts-rec gw-rec" style="border-left-color:' + ({ ripen: "#7C9A7A", frame: "#4F6882", step: "#B86B52" })[k] + '"><div class="ts-rtop"><b>' + e(T.t) + '</b><span class="ts-tag' + (rec ? "" : " pv") + '">' + (rec ? "Fits best" : "Preview") + '</span></div><p class="ts-dom">' + e(T.sub) + "</p>";
    if (!rec) h += '<p class="ts-pr">' + e(T.line) + "</p>";
    return h + '<button type="button" class="ui-primary ts-open" data-act="gOpen" data-v="' + k + '" data-p="' + p1 + '">' + e(G().openFmt.replace("{t}", T.t)) + "</button></div>";
  }
  function fitHTML() {
    var Gx = G(), rt = MEM.w ? route(MEM.w, MEM.t, MEM.f, MEM.sT) : null, view = MEM.view || (rt ? rt.tab : "ripen"), h = "";
    h += '<div class="ts-fhead"><p class="ui-eyebrow" style="margin:0">' + e(Gx.fitH) + "</p>" + (rt ? '<span class="gw-b">' + e(rt.badge) + "</span>" : "") + "</div>";
    if (rt) {
      h += '<h3 class="ts-title">' + e(rt.title) + '</h3><p class="ts-refl">' + e(rt.why.replace("{w}", wname(MEM.w))) + "</p>";
      if (rt.note) h += '<p class="gw-tn">' + e(rt.note) + "</p>";
      if (!MEM.sT) h += '<p class="ui-note" style="margin:0 0 10px">' + e(Gx.noSliders) + "</p>";
      h += '<div class="gw-best"><small>' + e(Gx.bestH) + "</small>" + rt.turns.map(function (id) { var x = turn(id); return x ? '<span class="gw-chip" style="--c:' + x.c + '"><i></i>' + e(x.held.join(" ")) + " → " + e(x.opens.join(" ")) + "</span>" : ""; }).join("") + "</div>";
    } else h += '<p class="ts-refl">' + e(Gx.untouched) + "</p>";
    h += tabBox(view, rt);
    if (rt && rt.storm) h += '<button type="button" class="ui-link gw-storm" data-act="gStorm">' + e(Gx.storm) + "</button>";
    h += '<div class="ts-strip" role="group" aria-label="Preview each tab">' + ["ripen", "frame", "step"].map(function (k) { var T = Gx.tabs[k]; return '<button type="button" class="ts-mini" data-v="' + k + '" aria-pressed="' + (view === k) + '"><b>' + e(T.t) + "</b><small>" + e(T.badge) + "</small>" + (rt && rt.tab === k ? "<i>fits best</i>" : "") + "</button>"; }).join("") + "</div>";
    return h + '<p class="ui-note" style="margin:8px 0 0">' + e(Gx.fitNote) + "</p>";
  }
  function swHTML() {
    var Gx = G(), L = lens(), C = X().C, wn = MEM.w ? wname(MEM.w) : "";
    var h = '<p class="ui-eyebrow">Stage window</p><h3 class="ts-title" style="font-size:20px">' + e(MEM.w ? Gx.stageH.replace("{w}", wn) : Gx.stageH.replace("{w}", "the weather")) + '</h3><p class="ui-muted" style="margin:0">' + e(Gx.stageSub) + "</p>";
    h += '<div class="wf-row" role="group" aria-label="The eight stages: choose Grow\'s lens">' + ORD.map(function (sid) { return '<button type="button" class="wf-s gw-s" data-s="' + sid + '" aria-pressed="' + (L === sid) + '"><span class="wf-img"><img class="o4-dy" src="img/st-' + sid + '.webp" alt="" loading="lazy" decoding="async"><img class="o4-nt" src="img/st-' + sid + '-n.webp" alt="" loading="lazy" decoding="async"></span><span class="wf-n">' + e(sname(sid)) + "</span></button>"; }).join("") + "</div>";
    h += '<div class="gw-swo" aria-live="polite">';
    if (!MEM.w) h += '<p class="wf-hint">' + e(Gx.pickWorld) + "</p>";
    else if (!L) h += '<p class="wf-hint">' + e(Gx.stageSub) + "</p>";
    else h += '<p class="gw-sk">' + e(sname(L)) + '<span class="gw-ltag">' + e(Gx.lensL) + '</span></p><p class="gw-sk">' + e(Gx.meetL.replace("{w}", wn)) + '</p><p class="gw-sl">' + e(((C.wfh || {})[MEM.w] || {})[L] || "") + '</p><p class="gw-sk">' + e(Gx.shiftL) + '</p><p class="gw-ss">' + e((Gx.shifts[MEM.w] || {})[L] || "") + "</p>";
    return h + '</div><p class="ui-note" style="margin:10px 0 0">' + e(Gx.stageNote) + "</p>";
  }
  R.gcomp = {
    html: function () {
      var Gx = G(), N = Gx.names;
      var left = '<div class="ts-card gw-left"><div class="gw-halo">' + haloSvg() + '<p class="gw-poe"></p><div class="gw-st" aria-live="polite"><b></b><span></span></div></div>';
      left += '<div class="ts-sliders">' + [["t", "rt", "nt"], ["f", "rf", "nf"]].map(function (k) { return '<div class="ts-row"><label for="gw-' + k[0] + '" class="ts-name gw-' + k[2] + '"><i class="ts-sw gw-sw-' + k[0] + '"></i>' + e(N[k[0]]) + " <small>" + e(Gx.hints[k[0]]) + '</small></label><span class="ts-val" data-k="' + k[0] + '"></span><input type="range" id="gw-' + k[0] + '" class="ts-rng gw-' + k[1] + '" data-k="' + k[0] + '" min="0" max="100" value="' + MEM[k[0]] + '"></div>'; }).join("") + "</div>";
      left += '<p class="ts-ph">' + e(Gx.presetsH) + '</p><div class="ts-presets">' + Gx.presets.map(function (p) { return '<button type="button" class="ts-pre gw-pre" data-p="' + p[0] + '" aria-pressed="' + (MEM.preset === p[0]) + '">' + e(p[1]) + "</button>"; }).join("") + "</div></div>";
      var right = '<div class="ts-card gw-fit" aria-live="polite"></div><div class="ts-card gw-sw"></div>';
      var straight = '<p class="ts-straight">' + e(Gx.straight) + ": " + ["ripen", "frame", "step"].map(function (k) { return '<button type="button" class="ui-link" data-act="gOpen" data-v="' + k + '" data-plain="1">' + e(Gx.tabs[k].t) + "</button>"; }).join(" · ") + "</p>";
      var how = '<details class="ui-details ts-fold gw-how"><summary>' + e(Gx.howH) + "</summary>" + Gx.how.map(function (x) { return "<p>" + X().md(x) + "</p>"; }).join("") + '<p class="ui-note">' + e(Gx.howSrc) + "</p></details>";
      return '<div class="gw" data-vz="gcomp" data-arg=""><p class="gw-lead">' + e(Gx.lead) + "</p>" + band() + '<div class="ts-grid"><div>' + left + "</div><div>" + right + "</div></div>" + straight + how + "</div>";
    },
    mount: function (f) {
      var Gx = G();
      function paint() {
        var st = stance(MEM.t, MEM.f), S = Gx.stances[st], rt = MEM.w ? route(MEM.w, MEM.t, MEM.f, MEM.sT) : null;
        var rT = f.querySelector(".gw-rt0"), rF = f.querySelector(".gw-rf0");
        rT.setAttribute("r", (58 + MEM.t / 100 * 58).toFixed(1)); rT.style.opacity = (0.35 + MEM.t / 100 * 0.65).toFixed(2);
        rF.setAttribute("r", (58 + MEM.f / 100 * 58).toFixed(1)); rF.style.opacity = (0.35 + MEM.f / 100 * 0.65).toFixed(2);
        f.querySelector(".gw-cimg").innerHTML = centre();
        var w = MEM.w ? H.world(MEM.w) : null;
        f.querySelector(".gw-poe").textContent = w ? "“" + H.txt(w.glance.line) + "”" : "";
        f.querySelector(".gw-st b").textContent = MEM.sT ? S[0] : Gx.unStance;
        f.querySelector(".gw-st span").textContent = MEM.sT ? S[1] : "";
        ["t", "f"].forEach(function (k) { var v = f.querySelector('.ts-val[data-k="' + k + '"]'); v.innerHTML = "<b>" + e(word(MEM[k])) + "</b> " + MEM[k]; var r = f.querySelector('.ts-rng[data-k="' + k + '"]'); if (+r.value !== MEM[k]) r.value = MEM[k]; r.setAttribute("aria-valuetext", word(MEM[k])); });
        f.querySelectorAll(".gw-pre").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-p") === MEM.preset)); });
        f.querySelectorAll(".gw-w").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-w") === MEM.w)); });
        var fit = f.querySelector(".gw-fit"); fit.className = "ts-card gw-fit r-" + (MEM.view || (rt ? rt.tab : "ripen")); fit.innerHTML = fitHTML();
        f.querySelector(".gw-sw").innerHTML = swHTML();
        try { document.dispatchEvent(new CustomEvent("psydev:gw", { detail: { w: MEM.w, wname: MEM.w ? wname(MEM.w) : "", t: MEM.t, f: MEM.f, wT: MEM.wT, sT: MEM.sT, stance: st, stanceName: S[0], route: rt ? rt.key : "", tab: rt ? rt.tab : "" } })); } catch (x) {}
      }
      f.addEventListener("click", function (ev) {
        var b = ev.target.closest(".gw-w"); if (b) { var id = b.getAttribute("data-w"); MEM.w = MEM.w === id ? "" : id; MEM.wT = !!MEM.w; MEM.view = ""; paint(); return; }
        var p = ev.target.closest(".gw-pre"); if (p) { var q = Gx.presets.filter(function (x) { return x[0] === p.getAttribute("data-p"); })[0]; MEM.t = q[2]; MEM.f = q[3]; MEM.sT = true; MEM.preset = q[0]; MEM.view = ""; paint(); return; }
        var mn = ev.target.closest(".ts-mini"); if (mn) { MEM.view = mn.getAttribute("data-v"); paint(); return; }
        var s = ev.target.closest(".gw-s"); if (s) { try { document.dispatchEvent(new CustomEvent("psydev:gwlens", { detail: { id: s.getAttribute("data-s") } })); } catch (x) {} paint(); }
      });
      f.querySelectorAll(".ts-rng").forEach(function (r) { r.addEventListener("input", function () { MEM[r.getAttribute("data-k")] = +r.value; MEM.sT = true; MEM.preset = ""; MEM.view = ""; paint(); }); });
      paint();
    }
  };
})();
