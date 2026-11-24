/* PsyDev UI. Reads state only through App.getState() / selectors; changes it only through App.dispatch(). */
(function () {
  "use strict";
  var VZ = function () { return (window.App && App.viz ? App.viz : { after: function () { return ''; }, hero: function () { return ''; }, html: function () { return ''; }, setPage: function () {}, mount: function () {}, unmount: function () {}, init: function () {} }); };
  var C = null, ui = { route: "study", hist: [], pop: null, run: null, filter: "all", importPrep: null, msg: "" };
  var $ = function (s) { return document.querySelector(s); };
  var ST = function () { return App.getState(); };
  var mode = function () { return ST().settings.term; };

  /* ---------- text ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(x) { if (x && typeof x === "object" && !Array.isArray(x)) return x[mode()] != null ? x[mode()] : (x.p || x.b || ""); return x == null ? "" : x; }
  var termSeq = 0;
  function term(key) {
    var t = C.terms[key]; if (!t) return esc(key);
    var label = mode() === "b" ? t.b : t.p;
    if (mode() !== "b" || (!t.kanji && !t.note)) return esc(label);
    var id = "tp" + (termSeq++);
    return '<button type="button" class="ui-term" data-act="term" data-k="' + esc(key) + '" aria-expanded="false" aria-controls="' + id + '">' + esc(label) + '</button><span id="' + id + '" hidden></span>';
  }
  function md(x) {
    var s = esc(pick(x));
    s = s.replace(/\[\[([a-z0-9-]+)\]\]/g, function (m, k) { return term(k); });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return s;
  }
  function blocks(list) { return (list || []).map(block).join(""); }
  function block(b) {
    if (!b) return "";
    var x = pick(b.x);
    switch (b.t) {
      case "p": return x ? "<p>" + md(b.x) + "</p>" : "";
      case "h": return "<h3 style=\"margin:18px 0 8px\">" + md(b.x) + "</h3>" + VZ().after(b.x);
      case "list": return '<ul class="ui-list">' + (b.x || []).map(function (i) { return "<li>" + md(i) + "</li>"; }).join("") + "</ul>";
      case "steps": return '<ol class="ui-steps">' + (b.x || []).map(function (i) { return "<li><strong>" + md(i[0]) + ".</strong> " + md(i[1]) + "</li>"; }).join("") + "</ol>";
      case "table": return table(b.head, b.rows);
      case "quote": return '<blockquote class="ui-quote">' + md(b.x) + (b.by ? '<span class="by">' + esc(b.by) + "</span>" : "") + "</blockquote>";
      case "note": return x ? '<p class="ui-note">' + md(b.x) + "</p>" : "";
      case "tag": return x ? '<div class="ui-tag ' + (b.kind === "interp" ? "interp" : "research") + '"><b>' + (b.kind === "interp" ? "Interpretation" : "Research says") + "</b>" + md(b.x) + "</div>" : "";
      default: return "";
    }
  }
  function table(head, rows) {
    head = (head || []).map(pick);
    var h = '<div class="ui-tablewrap"><table class="ui-table stack"><thead><tr>' + head.map(function (c) { return "<th scope=\"col\">" + esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>";
    (rows || []).forEach(function (r) {
      h += "<tr>" + r.map(function (c, i) { var lab = head[i] || ""; return (i === 0 && !head[0] ? '<th scope="row" style="font-weight:600;color:var(--ink)">' + md(c) + "</th>" : '<td data-h="' + esc(lab) + '">' + md(c) + "</td>"); }).join("") + "</tr>";
    });
    return h + "</tbody></table></div>";
  }

  /* ---------- icons ---------- */
  var IC = {
    study: '<path d="M3 5c2.5-.8 5-.6 7 1 2-1.6 4.5-1.8 7-1v11c-2.5-.8-5-.6-7 1-2-1.6-4.5-1.8-7-1z"/><path d="M10 6v11"/>',
    practice: '<circle cx="10" cy="10" r="6.5"/><path d="M10 6.5v3.8l2.4 1.6"/>',
    book: '<path d="M5 3h9a1 1 0 0 1 1 1v13H6a1 1 0 0 1-1-1z"/><path d="M5 15.5a1.5 1.5 0 0 1 1.5-1.5H15M8 7h4"/>',
    back: '<path d="M12 4l-6 6 6 6"/>',
    enso: '<path d="M17 7.5A7 7 0 1 0 17.5 12" stroke-linecap="round"/>'
  };
  function svg(k, label) { return '<svg viewBox="0 0 20 20" ' + (label ? 'role="img" aria-label="' + esc(label) + '"' : 'aria-hidden="true"') + ">" + IC[k] + "</svg>"; }

  /* ---------- navigation ---------- */
  function go(route, push) {
    if (push !== false && ui.route !== route) ui.hist.push(ui.route);
    ui.route = route; ui.pop = null; ui.enso = null;
    var tab = /^(practice|proc|grow|p\/|run\/|safety|dignity)/.test(route) ? "practice" : /^(notebook|entry)/.test(route) ? "notebook" : "study";
    if (App.isLoaded() && !/^onboarding/.test(route)) App.dispatch("settings/setLast", { tab: tab, route: route });
    render(); window.scrollTo(0, 0);
    var v = $("#view"); if (v) v.focus({ preventScroll: true });
  }
  function back() { var r = ui.hist.pop(); if (!r) r = /^(proc|grow|p\/|run\/|safety|dignity)/.test(ui.route) ? "practice" : "study"; go(r, false); }
  function tabOf(route) { return /^(practice|proc|grow|p\/|run\/|safety|dignity)/.test(route) ? "practice" : /^(notebook|entry)/.test(route) ? "notebook" : "study"; }

  /* ---------- shell ---------- */
  var contentProblems = [];
  function shell(title, inner, opts) {
    opts = opts || {};
    if (ui.peek && ui.peek.id === "feel" && !/^run\//.test(ui.route) && ui.route !== "dignity") inner = '<div class="ui-row dg-ret"><button class="ui-primary" data-act="back">Back to your map</button></div>' + inner;
    var top = '<header class="sh-top"><div class="ui-wrap">' +
      (opts.back ? '<button class="sh-icon" data-act="back" aria-label="Back">' + svg("back") + "</button>" : "") +
      '<span class="sh-title">' + esc(title) + "</span>" +
      '<button class="sh-term ui-chip" data-act="toggleTerm" aria-label="Terminology: ' + (mode() === "b" ? "Buddhist terms. Switch to psychology terms" : "Psychology terms. Switch to Buddhist terms") + '">' + (mode() === "b" ? "Buddhist" : "Psychology") + "</button>" +
      '<button class="sh-icon" data-act="nav" data-r="notebook" aria-label="Your notebook"' + (tabOf(ui.route) === "notebook" ? ' aria-current="page"' : "") + ">" + svg("book") + "</button></div></header>";
    var t = tabOf(ui.route);
    var nav = '<nav class="sh-nav" aria-label="Main"><div class="ui-wrap">' +
      '<button data-act="nav" data-r="study"' + (t === "study" ? ' aria-current="page"' : "") + ">" + svg("study") + "Study</button>" +
      '<button data-act="nav" data-r="practice"' + (t === "practice" ? ' aria-current="page"' : "") + ">" + svg("practice") + "Practice</button></div></nav>";
    var st = App.status(), banner = "";
    if (st.s === "error") banner = '<div class="ui-banner err" role="alert"><p style="margin:0 0 8px">' + esc(st.msg) + "</p>" + (App.rawStored() ? '<button data-act="dlRaw">Download what\'s stored</button>' : "") + "</div>";
    else if (st.msg) banner = '<div class="ui-banner err" role="status">' + esc(st.msg) + "</div>";
    return top + '<main id="view" tabindex="-1"><div class="ui-wrap">' + banner + inner + "</div></main>" + (opts.nonav ? "" : nav);
  }
  function chantIcon() { return '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">' + IC.enso + "</svg>"; }
  function tintStyle(t) { return t ? ' style="--tint:var(--t-' + t + ');--tink:var(--i-' + t + ')"' : ""; }

  /* ---------- study ---------- */
  var INTRO_SHORT = ["Two maps", "Whose map", "What a stage is", "Weather and climate", "Without ranking"];
  function introCard() {
    var n = ui.introN || 0, L = C.intro.length, first = false;
    var h = '<details class="ui-details in-card"' + (first || ui.introOpen ? " open" : "") + '><summary><span class="in-sum"><b>How to read this map</b><span class="s">' + L + ' short steps</span></span></summary>';
    h += '<div class="in-nav" role="tablist" aria-label="How to read this map">' + C.intro.map(function (s, i) { return '<button type="button" role="tab" class="in-step" data-act="introGo" data-v="' + i + '" aria-selected="' + (i === n) + '" aria-controls="in-p' + i + '" aria-label="' + (i + 1) + ". " + esc(pick(s.title)) + '"><span class="cf-num">' + (i + 1) + '</span><span class="in-st">' + esc(INTRO_SHORT[i] || pick(s.title)) + "</span></button>"; }).join("") + "</div>";
    h += C.intro.map(function (s, i) {
      return '<section class="in-pane" id="in-p' + i + '" role="tabpanel"' + (i === n ? "" : " hidden") + '><h3>' + md(s.title) + "</h3>" + VZ().hero("intro", i) + blocks(s.body) +
        '<div class="rn-nav in-pn">' + (i > 0 ? '<button data-act="introGo" data-v="' + (i - 1) + '">Back</button>' : "<span></span>") + (i < L - 1 ? '<button class="ui-primary" data-act="introGo" data-v="' + (i + 1) + '">Next: ' + esc(INTRO_SHORT[i + 1]) + "</button>" : '<button class="ui-primary" data-act="introDone">Fold this away</button>') + "</div></section>";
    }).join("");
    return h + "</details>";
  }
  function vStudy() {
    var s = ST(), h = '<div class="st-hero"><p class="ui-eyebrow">Study</p><h1>The weather and the climate</h1><p class="ui-lede">' + md({ p: "Moment-to-moment states, and the slower ways people make meaning.", b: "The Ten Worlds you move through each day, and the slower ways people make meaning." }) + "</p></div>";
    h += '<p class="st-about">A personal synthesis, made with Claude as a tool. Not SGI teaching, and not Cook-Greuter\'s theory. <button class="ui-link" data-act="nav" data-r="about">About PsyDev</button></p>';
    h += VZ().hero("study", "");
    var last = s.settings.last && s.settings.last.route;
    if (last && /^(world|stage|intro|bridge|maps|refworlds|about)/.test(last)) h += '<button class="st-link" data-act="nav" data-r="' + esc(last) + '"><span><span class="ui-eyebrow">Continue</span><b>' + esc(routeLabel(last)) + "</b></span></button>";
    h += introCard();
    h += '<section class="pg-sec" aria-labelledby="h-w"><h2 id="h-w">' + "The Ten Worlds" + '</h2><p class="ui-muted">' + md({ p: "Ten states anyone can move through in a single day. Each one contains all the others. Tap a world on the painting to open it.", b: "Ten life states anyone can manifest at any moment. Each contains all ten. Tap a world on the painting to open it." }) + "</p>";
    h += '</section>';
    h += '<section class="pg-sec" aria-labelledby="h-s"><h2 id="h-s">The stages</h2><p class="ui-muted">The early self, then seven ways of making meaning, each its own kind of tree. A stage describes a way of seeing, never a person. Tap a figure beside the painting to open one.</p></section>';
    h += '<p class="st-ref"><span>Reference</span><button class="ui-link" data-act="nav" data-r="about">About PsyDev</button><button class="ui-link" data-act="nav" data-r="worlds">About the Ten Worlds</button><button class="ui-link" data-act="nav" data-r="bridge">Weather and climate</button><button class="ui-link" data-act="nav" data-r="maps">Many maps</button><button class="ui-link" data-act="nav" data-r="refworlds">The Ten Worlds at a glance</button></p>';
    return shell("PsyDev", h);
  }
  function routeLabel(r) {
    var m;
    if ((m = r.match(/^world\/([^/]+)/))) { var w = C.worlds.filter(function (x) { return x.id === m[1]; })[0]; return w ? pick(w.name) : "The Ten Worlds"; }
    if ((m = r.match(/^stage\/([^/]+)/))) { var g = C.stages.filter(function (x) { return x.id === m[1]; })[0]; return g ? "The " + g.name : (m[1] === "early" ? "The early self" : "The stages"); }
    if ((m = r.match(/^intro\/(\d+)/))) return "Start here · " + pick(C.intro[+m[1]].title);
    return { bridge: pick(C.bridge.title), dignity: "The ten dignity elements", maps: "Many maps", refworlds: "The Ten Worlds at a glance", about: "About PsyDev" }[r] || "Study";
  }
  function depthSeg(base, d) {
    var L = [["glance", "Glance"], ["understand", "Understand"], ["deeper", "Go deeper"]];
    return '<div class="ui-seg" role="group" aria-label="Depth">' + L.map(function (x) { return '<button data-act="nav" data-r="' + base + "/" + x[0] + '" aria-pressed="' + (x[0] === d) + '">' + x[1] + "</button>"; }).join("") + "</div>";
  }
  function chantCard(c, wid) {
    var b = mode() === "b";
    if (c.fuel && wid) return '<section class="pg-chant" aria-labelledby="h-ch"><h3 id="h-ch">' + chantIcon() + (b ? "Bring it to your chanting" : "Bring it to your practice") + '</h3>' + VZ().html("fuel", wid) + "</section>";
    return '<section class="pg-chant" aria-labelledby="h-ch"><h3 id="h-ch">' + chantIcon() + (b ? "Bring it to your chanting" : "Bring it to your practice") + '</h3><div class="pg-kv">' +
      '<div><div class="l">A question to hold</div><div class="pg-q">' + md(c.hold) + "</div></div>" +
      '<div><div class="l">' + (b ? "A determination" : "An intention") + "</div>" + md(c.determine) + "</div>" +
      '<div><div class="l">What change might look like</div>' + md(c.life) + "</div></div>" +
      '<div class="ui-row"><button data-act="chantWith" data-q="' + esc(pick(c.hold)) + '">' + (b ? "Chant with this question" : "Sit with this question") + "</button></div></section>";
  }
  function pnav(list, i, base, labelFn) {
    var p = list[i - 1], n = list[i + 1];
    return '<div class="pg-pn">' + (p ? '<button data-act="nav" data-r="' + base + "/" + p.id + '/glance"><span class="d">Previous</span>' + esc(labelFn(p)) + "</button>" : "") + (n ? '<button data-act="nav" data-r="' + base + "/" + n.id + '/glance" style="text-align:right"><span class="d">Next</span>' + esc(labelFn(n)) + "</button>" : "") + "</div>";
  }
  function bridgePart(which) {
    var B = C.bridge.body || [], out = [], on = false, re = which === "connect" ? /^Where they connect/ : which === "differ" ? /^Where they differ/ : /^No bridge/;
    B.forEach(function (b) { if (b.t === "h") { on = re.test(pick(b.x)); if (on) out.push(b); return; } if (on || (which === "nobridge" && b.t === "tag" && out.length)) out.push(b); });
    return out;
  }
  function wholeFold(id, d) {
    var WI = C.worldsIntro, inner;
    VZ().setPage("worlds", "");
    try {
      if (d === "glance") inner = blocks(WI.glance);
      else if (d === "understand") inner = blocks(WI.understand) + '<h3 style="margin:18px 0 8px">Where the two maps connect</h3><p>' + md(C.bridge.body[0].x) + "</p>" + blocks(bridgePart("connect").slice(1));
      else inner = blocks(WI.deeper) + blocks(bridgePart("nobridge"));
    } finally { VZ().setPage("world", id); }
    return '<details class="ui-details wd-whole"><summary>The Ten Worlds as a whole</summary>' + inner + "</details>";
  }
  function tempting(id) {
    var t = bridgePart("differ").filter(function (b) { return b.t === "table"; })[0]; if (!t) return "";
    var rows = (t.rows || []).filter(function (r) { var k = pick(r[0]); return id === "learning" || id === "realization" ? /Learning|Realization/.test(k) : id === "bodhisattva" ? /^Bodhisattva/.test(k) : id === "buddhahood" ? /^Buddhahood/.test(k) : false; });
    return rows.map(function (r) { return '<div class="ui-card flat wd-tempt"><p class="sg-l">A tempting match, and why it breaks</p><p><b>' + md(r[0]) + "</b></p><p>" + md(r[1]) + "</p></div>"; }).join("");
  }
  function vWorld(id, d) {
    var i = C.worlds.map(function (w) { return w.id; }).indexOf(id), w = C.worlds[i];
    if (!w) return vMissing();
    VZ().setPage("world", id);
    var DI = { glance: 0, understand: 1, deeper: 2 }[d] || 0, nm = pick(w.name);
    var h = dkBan("world-" + id, "", "", false) + '<div class="pg-head has-bleed wd-head">' + (VZ().bleed ? VZ().bleed(id) : "") + '<button type="button" class="wd-seal" data-act="ensoOpen" aria-label="Open the ensō painting of ' + esc(nm) + '"><img src="img/w-' + id + '.webp" alt="" decoding="async"></button><div class="k" lang="ja">' + esc(w.kanji) + '</div><p class="sub">' + esc(w.romaji) + " · " + (w.group === "six" ? "one of the six paths" : "one of the four noble worlds") + "</p><h1>" + md(w.name) + '</h1><p class="ui-lede">' + md(w.glance.line) + "</p></div>";
    h += depthSeg("world/" + id, d) + VZ().hero("world", id) + '<div class="ui-row pg-innow"><button data-act="inNow" data-v="' + id + '">I’m in ' + esc(nm) + " now</button></div>";
    if (d === "glance") {
      var g = w.glance;
      h += '<div class="sg wd-g"><div class="sg-pair"><div><p class="sg-l">What it feels like</p>' + md(g.feels) + "</div><div>" + (g.pull ? '<p class="sg-l">Its pull</p>' + md(g.pull) : '<p class="sg-l">Its constructive side</p>' + md(g.constructive)) + '</div></div><div class="sg-pair"><div><p class="sg-l">' + (mode() === "b" ? "As SGI describes it" : "In Nichiren Buddhism") + "</p>" + md(g.sgi) + "</div><div>" + (g.question ? '<p class="sg-l">Its question</p><p class="pg-q">' + md(g.question) + "</p>" : '<p class="sg-l">Notice it</p>' + md(g.notice)) + "</div></div></div>";
      h += '<section class="pg-sec wd-from" aria-labelledby="h-wf"><h2 id="h-wf">' + esc(nm) + ' from each stage</h2><p class="ui-muted">The same weather looks different from each way of making meaning.</p>' + VZ().html("wfrom", id) + "</section>";
    } else if (d === "understand") {
      h += w.understand.map(function (s) { return '<section class="pg-sec"><h2>' + md(s.h) + "</h2>" + VZ().after(s.h) + blocks(s.body) + "</section>"; }).join("") + tempting(id);
    } else {
      var groups = [], cur = null;
      (w.deeper || []).forEach(function (b) { if (b.t === "h") { cur = { h: b, body: [] }; groups.push(cur); } else { if (!cur) { cur = { h: null, body: [] }; groups.push(cur); } cur.body.push(b); } });
      var openN = 0;
      h += '<section class="pg-sec wd-deep"><h2>Go deeper</h2>' + groups.map(function (gr) {
        var title = gr.h ? pick(gr.h.x) : "", keep = !gr.h || openN < 3 || /^Buddhahood within|^The nine worlds within/.test(title);
        if (gr.h && keep) openN++;
        if (keep) return blocks(gr.h ? [gr.h] : []) + blocks(gr.body);
        return '<details class="ui-details"><summary>' + md(gr.h.x) + "</summary>" + blocks(gr.body) + "</details>";
      }).join("") + "</section>";
    }
    h += wholeFold(id, d);
    if (w.chant.fuel || d !== "deeper") h += chantCard(w.chant, w.id + "@" + DI);
    h += pnav(C.worlds, i, "world", function (x) { return pick(x.name); });
    if (ui.enso === id) h += '<div class="pv-sheet wd-sheet" role="dialog" aria-modal="true" aria-label="The ensō painting of ' + esc(nm) + '"><div class="pv-sh-in">' + VZ().hero("worldart", id) + '<div class="ui-row"><button class="ui-primary" data-act="ensoClose">Close</button></div></div></div>';
    return shell(nm, '<div' + tintStyle(null) + ">" + h + "</div>", { back: true });
  }
  function vStage(id, d) {
    var i = C.stages.map(function (s) { return s.id; }).indexOf(id), g = C.stages[i] || (id === "early" ? C.earlyStage : null);
    if (!g) return vMissing();
    VZ().setPage("stage", id);
    var h = dkBan("stage-" + g.id, "", "", false) + '<div class="pg-head"' + tintStyle(g.tint) + '><p class="sub">' + esc(g.sub || "One of seven ways of making meaning") + '</p><h1>' + esc(g.title || "The " + g.name) + '</h1>' + (g.v2 ? '<img class="sg-seal" src="img/dg/' + g.id + '-icon.webp" alt="" decoding="async">' : '') + '<p class="ui-lede">' + md(g.glance.core) + "</p></div>";
    if (ST().settings.focus === id) h += '<p class="ui-muted" style="margin-top:10px">Your focus stage (your choice).</p>';
    h += (g.v2 ? "" : VZ().hero("stageart", id)) + depthSeg("stage/" + id, d) + VZ().hero("stage", id);
    if (g.v2) {
      var x = g.glance, D = g.deeper;
      if (d === "glance") {
        if (id === "early") h += '<details class="ui-details sg-before" open><summary>' + esc(C.early.title.replace(/^Before these: /, "Before the stages: ")) + "</summary>" + blocks(C.early.body) + "</details>";
        h += '<div class="sg"><p class="sg-in">' + md(x.inside) + '</p>' +
          [[["What you can see", x.sees], ["What you can't yet see", x.cantSee]], [["Its gift", x.gift], ["Its shadow", x.shadow]]].map(function (p) { return '<div class="sg-pair">' + p.map(function (q) { return '<div><p class="sg-l">' + q[0] + "</p>" + md(q[1]) + "</div>"; }).join("") + "</div>"; }).join("") +
          '<div class="sg-q"><span class="sg-dot on" aria-hidden="true"></span><p class="sg-l">Its question</p><span class="sg-line" aria-hidden="true"></span><p>' + md(x.question) + '</p><span class="sg-dot" aria-hidden="true"></span><p class="sg-l">The question that opens what comes next</p><span></span><p>' + md(x.next) + '</p></div>' +
          '<p class="sg-try"><strong>Try this.</strong> ' + md(x.tryThis) + "</p></div>";
        h += '<section class="pg-sec sg-tw" aria-labelledby="h-tw"><h2 id="h-tw">The Ten Worlds from here</h2><p class="ui-muted">How each life state feels from inside ' + (id === "early" ? "the early self" : "the " + esc(g.name)) + '. Tap a world; tap the figure to meet the role.</p>' + VZ().html("chips", id) + '<div class="wc-out" id="wc-out-' + id + '" aria-live="polite" hidden></div></section>';
        var tree = VZ().hero("stageart", id);
        if (tree) h += '<details class="ui-details sg-tree"><summary>The tree and its cord</summary>' + tree + "</details>";
      } else if (d === "understand") {
        var tsc = C.sys && C.sys.sig[id] ? '<section class="pg-sec ts-stsec" aria-labelledby="h-ts"><h2 id="h-ts">' + esc(C.sys.stageH) + "</h2>" + VZ().html("tsstage", id) + '<div class="ui-row"><button data-act="sysCmp" data-v="' + id + '">' + esc(C.sys.stageBtn) + "</button></div></section>" : "";
        h += g.understand.map(function (sec, si) { var swg = /moving in and out/i.test(sec.h) ? VZ().html("swing", id) : ""; return '<section class="pg-sec"><h2>' + md(sec.h) + "</h2>" + sec.body.map(function (bb, bi) { if (swg && bi === 2) return swg; return bb.t === "steps" ? VZ().html("walk", id + "|" + si + "|" + bi) : (bb.t === "table" && /lives in you/.test(sec.h) ? (VZ().html("tip", id) || blocks([bb])) : blocks([bb])); }).join("") + (/lives in you/.test(sec.h) && D.watch ? '<div class="tc-watch"><p class="sg-l">Watch for</p>' + blocks(D.watch) + "</div>" : "") + "</section>"; }).join("") + tsc;
      } else {
        h += '<section class="pg-sec"><h2>Dignity at this stage</h2>' + (VZ().html("deck", id) || blocks(D.dignity)) + "</section>" +
          (D.study ? '<section class="pg-sec"><h2>Study together</h2>' + blocks([{ t: "list", x: D.study }]) + "</section>" : "") +
          '<details class="ui-details"><summary>How it sounds</summary>' + blocks(D.sounds) + "</details>" +
          [["Look-alikes", D.lookalikes], ["Many maps", D.maps], ["Research notes", D.notes]].map(function (z) { return z[1] ? '<details class="ui-details"><summary>' + z[0] + "</summary>" + blocks(z[1]) + "</details>" : ""; }).join("");
      }
      h += chantCard(g.chant, g.id + "@" + ({ glance: 0, understand: 1, deeper: 2 }[d] || 0)) + '<p class="cf-out">Work with this in Grow: <button class="ui-link" data-act="gStageGo" data-v="' + id + ':ripen">' + esc(C.grow.stageLinks[0]) + '</button> · <button class="ui-link" data-act="gStageGo" data-v="' + id + ':frame">' + esc(C.grow.stageLinks[1]) + "</button></p>";
    } else if (d === "glance") {
      var x = g.glance;
      h += '<div class="pg-kv">' + [["What this way of seeing can see", x.sees], ["What it can't yet see", x.cantSee], ["Its gift", x.gift], ["Its shadow", x.shadow]].map(function (r) { return '<div><div class="l">' + r[0] + "</div>" + md(r[1]) + "</div>"; }).join("") +
        '<div><div class="l">Its question</div><div class="pg-q">' + md(x.question) + '</div><div class="l" style="margin-top:10px">The question that opens what comes next</div><div class="pg-q">' + md(x.next) + "</div></div>" +
        '<div><div class="l">What helps</div>' + md(x.helps) + "</div>" +
        '<div><div class="l">' + (mode() === "b" ? "In the moment (life states)" : "In the moment (states, not stages)") + "</div>" + md(x.moment) + "</div>" +
        '<div><div class="l">Try this</div>' + md(x.tryThis) + "</div></div>";
      h += chantCard(g.chant);
    } else if (d === "understand") {
      h += g.understand.map(function (s) { return '<section class="pg-sec"><h2>' + md(s.h) + "</h2>" + VZ().after(s.h) + blocks(s.body) + "</section>"; }).join("") + chantCard(g.chant);
    } else {
      var D = g.deeper;
      h += [["Look-alikes", D.lookalikes], ["Dignity at this stage", D.dignity], ["Many maps", D.maps], ["How it sounds", D.sounds], ["Research notes", D.notes]].map(function (s, k) { return '<details class="ui-details"' + (k === 0 ? " open" : "") + "><summary>" + s[0] + "</summary>" + blocks(s[1]) + "</details>"; }).join("");
    }
    h += '<div class="ui-row"><button data-act="setFocus" data-v="' + (ST().settings.focus === id ? "" : id) + '">' + (ST().settings.focus === id ? "Clear my focus stage" : "Make this my focus stage") + "</button></div>";
    h += pnav(C.stages, i, "stage", function (x) { return "The " + x.name; });
    return shell("The " + g.name, h, { back: true });
  }

  /* ---------- part 32: decoration (Rinpa gold banners with mist bands and a gold cartouche) ---------- */
  var DKI = {};
  var DK = { "stage-early": "At the edge of a dark grove a small figure clutches a vermilion fruit, watching the open field warily.", "stage-diplomat": "Under a cherry tree a seated circle makes room for a newcomer; a crimson cord ties the gift passed between them.", "stage-expert": "A craftsman measures a cedar beam with a carpenter's square while apprentices watch; a persimmon cord hangs from the square.", "stage-achiever": "A figure climbs a mountain path toward a summit post flying a yellow pennant, companions following below.", "stage-pluralist": "Figures sit in a ring by a lake, each with a different lantern, around a pine-green cloth.", "stage-strategist": "On a terrace above branching rivers, two figures play Go; a lapis cord is tied to the stone bowl.", "stage-construct-aware": "Masks hang on a line between two pines; a figure looks at one lowered mask tied with a navy cord.", "stage-unitive": "A monk sits under wisteria by a still pond as travellers pass; a violet ribbon hangs from his sleeve.", "world-hell": "Dark storm clouds swallow the gold; a figure bent on a bare rock shelters a small vermilion ember.", "world-hunger": "On a cracked field a thin figure reaches for one vermilion persimmon just out of reach.", "world-animality": "Small figures scatter from a wild boar in tall grass; a vermilion rice bowl lies dropped.", "world-anger": "A lone figure on a cliff peak grips a vermilion banner in the gale, looking down on the valley.", "world-humanity": "Figures rest by a quiet stream outside a farmhouse; a vermilion maple leaf floats past.", "world-heaven": "A lantern boat drifts under cherry blossoms, figures dancing aboard; one raises a vermilion cup.", "world-learning": "In a pavilion among pines a teacher unrolls a scroll for students; a vermilion ribbon marks the place.", "world-realization": "A figure sits by a still mountain lake at dawn; the sun shows only as a vermilion reflection in the water.", "world-bodhisattva": "At a river crossing one figure in a boat reaches out to help another aboard; a vermilion rope passes between them.", "world-buddhahood": "Figures of all kinds stand together on a hilltop beside a white plum tree, facing a vermilion rising sun.", process: "Three travellers cross a bridge over a gold river; one carries a small vermilion bundle.", grow: "Three figures plant a row of young pines; the youngest is tied to its stake with a vermilion ribbon.", practice: "Three figures pause where a path forks at dawn; one holds a vermilion lantern.", notebook: "A figure writes at a low desk under a pine; one page bears a vermilion stamp.", dignity: "A circle of figures under a plum tree leaves a place for a newcomer, who is offered a vermilion cup.", confluence: "A blue river and a green river meet without either disappearing; a small boat with a vermilion sail rides where they join.", maps: "Many small islands seen from above, linked by gold mist; one boat with a vermilion sail travels between them.", worlds: "One sky crosses a mountain range from storm to clear light; the sun shows only as a vermilion reflection in a still lake.", welcome: "Two figures step through an open garden gate hung with a vermilion lantern into a gold landscape.", shelter: "A figure walks through light snow toward a house under a pine, where someone waits in a warm vermilion doorway." };
  var dkCache = {};
  function dkMist(flip, seed) {
    var s0 = seed, r = function () { s0 = (s0 * 9301 + 49297) % 233280; return s0 / 233280; }, w = 400, h = 58, g = "";
    function band(x, y, bw, bh) { var st = bh * 0.45; return '<path d="M' + (x + bh / 2) + " " + y + "H" + (x + bw - bh / 2) + "a" + (bh / 2) + " " + (bh / 2) + " 0 0 1 0 " + bh + "H" + (x + st + bh / 2) + "a" + (bh / 2) + " " + (bh / 2) + " 0 0 1 0 " + (-bh + st) + "H" + (x + bh / 2) + "a" + (st / 2) + " " + (st / 2) + " 0 0 1 0 " + (-st) + 'Z"/>'; }
    (flip ? [[h - 21, 18], [h - 37, 12]] : [[3, 18], [21, 12]]).forEach(function (rw) { var x = -40 + r() * 60; while (x < w) { var bw = 100 + r() * 130; g += band(x.toFixed(1) * 1, (rw[0] + r() * 6 - 3).toFixed(1) * 1, bw.toFixed(1) * 1, rw[1]); x += bw + 40 + r() * 90; } });
    var edge = flip ? '<rect x="0" y="' + (h - 6) + '" width="' + w + '" height="6"/>' : '<rect x="0" y="0" width="' + w + '" height="6"/>', id = "dk" + seed;
    return '<svg class="' + (flip ? "dk-mb" : "dk-mt") + '" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="g' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ebcb76"/><stop offset="1" stop-color="#c79a42"/></linearGradient><pattern id="p' + id + '" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="none" stroke="#8a6420" stroke-opacity=".2" stroke-width=".8"/></pattern></defs><g fill="url(#g' + id + ')">' + g + edge + '</g><g fill="url(#p' + id + ')">' + g + edge + "</g></svg>";
  }
  function dkBan(key, title, kicker, small) {
    if (!DK[key]) return "";
    var n = 0; for (var i = 0; i < key.length; i++) n += key.charCodeAt(i);
    if (!dkCache[key]) dkCache[key] = dkMist(0, n * 7 % 997 + 11) + dkMist(1, n * 13 % 991 + 17);
    var t = title ? pick(title) : "";
    return '<header class="dk-ban' + (small ? " dk-sm" : "") + '"><img src="img/bn/' + (DKI[key] || key) + '.webp" alt="' + esc(DK[key]) + '" decoding="async"' + (small ? ' loading="lazy"' : "") + ">" + dkCache[key] + (t ? '<div class="dk-cart">' + (kicker ? "<small>" + esc(pick(kicker)) + "</small>" : "") + "<h1>" + md(t) + "</h1></div>" : "") + "</header>";
  }
  function vReading(title, body, extra, hero) { var bk = hero === "bridge" || ui.route === "about" ? "confluence" : ""; return shell(title, (bk ? dkBan(bk, title, hero === "bridge" ? "Where they meet" : "About") : '<div class="st-hero"><h1>' + md(title) + "</h1></div>") + (hero ? VZ().hero(hero, "") : "") + blocks(body) + (extra || ""), { back: true }); }
  function vIntro(n) {
    var s = C.intro[n]; if (!s) return vMissing();
    var nav = '<div class="pg-pn">' + (n > 0 ? '<button data-act="nav" data-r="intro/' + (n - 1) + '"><span class="d">Previous</span>' + md(C.intro[n - 1].title) + "</button>" : "") + (C.intro[n + 1] ? '<button data-act="nav" data-r="intro/' + (n + 1) + '" style="text-align:right"><span class="d">Next</span>' + md(C.intro[n + 1].title) + "</button>" : '<button data-act="nav" data-r="worlds" style="text-align:right"><span class="d">Begin</span>The Ten Worlds</button>') + "</div>";
    return shell("Start here", dkBan("welcome", s.title, "Start here · " + (n + 1) + " of " + C.intro.length, true) + VZ().hero("intro", n) + blocks(s.body) + nav, { back: true });
  }
  function vWorldsIntro() {
    var W = C.worldsIntro, d = ui.wiDepth || "glance";
    VZ().setPage("worlds", "");
    var h = dkBan("worlds", "About the Ten Worlds", "The Ten Worlds") + VZ().hero("worlds", "") +
      '<div class="ui-seg" role="group" aria-label="Depth">' + [["glance", "Glance"], ["understand", "Understand"], ["deeper", "Go deeper"]].map(function (x) { return '<button data-act="wiDepth" data-v="' + x[0] + '" aria-pressed="' + (x[0] === d) + '">' + x[1] + "</button>"; }).join("") + "</div>" + blocks(W[d]);
    h += '<div class="st-grid w5">' + C.worlds.map(function (w) { return '<button class="st-tile has-enso" data-act="nav" data-r="world/' + w.id + '/glance">' + (VZ().tile ? VZ().tile(w.id) : '<span class="k" lang="ja">' + esc(w.kanji) + "</span>") + "<b>" + md(w.name) + "</b></button>"; }).join("") + "</div>";
    return shell("The Ten Worlds", h, { back: true });
  }
  function vDignity() {
    var s = ST(), sel = ui.dgSel == null ? -1 : ui.dgSel, D = C.dignity, f = s.settings.focus || "";
    var h = dkBan("dignity", "The ten dignity elements", "Donna Hicks") + '<div class="st-hero dk-after"><p class="ui-lede">' + md({ p: "Donna Hicks's ten ways people honor, or wound, one another's worth.", b: "Donna Hicks's ten ways people honor, or wound, one another's worth. A psychology of the dignity of life." }) + "</p></div>";
    h += '<div class="dr-ring" role="group" aria-label="The ten elements. Choose one.">' + D.map(function (d, i) {
      var a = (-90 + i * 36) * Math.PI / 180, x = 50 + 40 * Math.cos(a), y = 49 + 40 * Math.sin(a);
      return '<button class="dr-m" data-act="dgSel" data-v="' + i + '" aria-pressed="' + (sel === i) + '" style="left:' + x.toFixed(2) + "%;top:" + y.toFixed(2) + '%"><img src="img/d-' + d.id + '.webp" alt=""><span>' + esc(d.name.replace(/^Acceptance of /, "").replace(/^Benefit of the Doubt$/, "Benefit of the doubt")) + "</span></button>";
    }).join("") + '<div class="dr-c" aria-live="polite">' + (sel > -1 ? "<b>" + esc(D[sel].name) + "</b><small>" + md(D[sel].gloss) + "</small>" : "<b>Dignity</b><small>Tap an element to open it.</small>") + "</div></div>";
    if (ui.peek) h = '<div class="ui-row dg-ret"><button class="ui-primary" data-act="back">Back to your map</button></div>' + h;
    if (sel < 0) return shell("Dignity elements", h + '<p class="ui-muted dr-hint">Each element opens into its painting, its question, and how the eight roles honor and miss it.</p>', { back: true });
    var d = D[sel], name = d.name;
    h += '<section class="dr-el" aria-labelledby="h-dr"><h2 id="h-dr">' + esc(name) + "</h2>" + VZ().html("dgart", d.id) + "<p>" + md(d.body) + '</p><p class="pg-q">' + md(d.question) + "</p>" +
      '<div class="ui-row"><button class="ui-primary" data-act="dgWeek" data-v="' + sel + '">Make this my element for the week</button></div>' + (function () { var fam = C.feel.clusters.filter(function (c) { return c.dg.indexOf(name) > -1; }).map(function (c) { return c.n; }); return (fam.length ? '<p class="dr-feel">When this one is missed, it often shows up as ' + esc(fam.join(", ").replace(/, ([^,]*)$/, " or $1").toLowerCase()) + ".</p>" : "") + '<div class="ui-row"><button data-act="mapIt" data-v="' + sel + '">Map a feeling about this</button></div>'; })() + '</section>';
    h += '<section class="dr-roles" aria-labelledby="h-drr"><h2 id="h-drr">' + esc(name) + ", through eight roles</h2><p class=\"ui-muted\">The same element, honored and missed in eight ways of making meaning. Drag the line across a painting to see it slip; turn the card for a practice." + (f ? " Your focus stage comes first." : "") + "</p>" + VZ().html("dgroles", d.id + ":" + f) + "</section>";
    var mine = App.sel.entriesNewestFirst(s).filter(function (en) { var x = en.data || {}; return (x.element && String(x.element).replace(/[*_]/g, "") === name) || (x.kind === "map" && (x.dignity || []).indexOf(name) > -1); }).slice(0, 6);
    h += '<section class="dr-notes" aria-labelledby="h-drn"><h2 id="h-drn">Your notes on ' + esc(name) + "</h2>" + (mine.length ? mine.map(function (en) { return '<button class="nb-entry" data-act="nav" data-r="entry/' + en.id + '"><span class="d">' + esc(niceDate(en)) + "</span><b>" + esc(kindLabel(en.kind)) + '</b><span class="x">' + esc(summary(en)) + "</span></button>"; }).join("") : '<p class="ui-muted">Nothing yet. Entries that name this element (feeling maps, daily reflections, weekly dignity practice, cards you keep from the stage) gather here.</p>') + "</section>";
    return shell("Dignity elements", h, { back: true });
  }
  function vMaps() {
    var M = C.maps, h = dkBan("maps", "Many maps", "Reference") + '<p>' + md(M.intro) + "</p>";
    h += table(M.table.head, M.table.rows);
    return shell("Many maps", h, { back: true });
  }
  function vRefWorlds() {
    var rows = C.worlds.map(function (w) { return [w.kanji, pick(w.name), w.romaji, w.group === "six" ? "six paths (六道 rokudō)" : "four noble worlds (四聖 shishō)"]; });
    return shell("The Ten Worlds", dkBan("worlds", "The Ten Worlds at a glance", "Reference") + table(["Kanji", "World", "Reading", "Group"], rows) + '<p class="ui-note">Names follow SGI-USA usage. Readings use the macron forms of the Soka Gakkai Dictionary of Buddhism; SGI web writing usually drops the macrons.</p>', { back: true });
  }
  function vMissing() { return shell("Not found", '<div class="st-hero"><h1>That page isn\'t here.</h1><p>It may have moved in an update.</p><button class="ui-primary" data-act="nav" data-r="study">Go to Study</button></div>', { back: true }); }

  /* ---------- practice ---------- */

  /* ---------- your own weather over time (worlds and roles, by day) ---------- */
  function dkey(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function worldIdOf(v) { if (!v) return ""; var w = C.worlds.filter(function (x) { return x.id === v || x.name === v || (x.name && (x.name.p === v || x.name.b === v)); })[0]; return w ? w.id : ""; }
  function weatherStrip() {
    var s = ST(), days = [], now = new Date(), any = false;
    for (var i = 13; i >= 0; i--) { var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); days.push({ k: dkey(d), d: d, w: null, r: null }); }
    var byK = {}; days.forEach(function (x) { byK[x.k] = x; });
    s.entries.slice().sort(function (a, b) { return a.ts < b.ts ? -1 : 1; }).forEach(function (en) {
      var x = byK[en.date]; if (!x) return;
      if (en.kind === "life") { var wid = worldIdOf(en.data && en.data.world); if (wid) { x.w = { id: wid, e: en.id, n: en.data.world }; any = true; } }
      if ((en.kind === "role" || en.kind === "grow") && en.data && en.data.stageId) { x.r = { id: en.data.stageId, e: en.id, n: en.data.role }; any = true; }
    });
    var h = '<section class="wx" aria-labelledby="h-wx"><h2 id="h-wx">Your own weather</h2>';
    if (!any) return h + '<p class="wx-key">The last two weeks, day by day: the world from each ' + esc(kindLabel("life").toLowerCase()) + ' on top, the role you named on stage below. Nothing yet; your check-ins will gather here.</p></section>';
    h += '<p class="wx-key">The last two weeks. Top: the world you named in a ' + esc(kindLabel("life").toLowerCase()) + '. Below: the role on stage. Tap one to open it.</p><div class="wx-strip" role="list" data-vz="wx">';
    days.forEach(function (x, i) {
      var lab = x.d.toLocaleDateString(undefined, { weekday: "narrow" }) + "<br>" + x.d.getDate();
      function cell(o, kind) {
        if (!o) return '<span class="wx-c empty" aria-hidden="true"></span>';
        var src = kind === "w" ? "img/wt-" + o.id + ".webp" : "img/cast/" + o.id + ".webp";
        return '<button class="wx-c' + (kind === "r" ? " role" : "") + '" data-act="nav" data-r="entry/' + o.e + '" aria-label="' + esc((kind === "w" ? "" : "On stage: ") + (o.n || o.id) + ", " + x.d.toLocaleDateString(undefined, { month: "short", day: "numeric" })) + '"><img src="' + src + '" alt=""></button>';
      }
      h += '<div class="wx-day" role="listitem"><span class="wx-d" aria-hidden="true">' + lab + "</span>" + cell(x.w, "w") + cell(x.r, "r") + "</div>";
    });
    return h + "</div></section>";
  }
  function vPractice() {
    var s = ST(), h = dkBan("practice", "Practice", "Choose a door");
    h += '<section class="tx" aria-labelledby="h-tx"><h2 id="h-tx">What is the texture of this moment?</h2><div class="tx-doors">' +
      '<button class="tx-d tx-pr" data-act="sysHome"><img src="img/d-safety.webp" alt=""><span class="tx-t"><b>Process</b><span>What I’m carrying from before: a memory, an old feeling, a rule I learned.</span></span></button>' +
      '<button class="tx-d tx-gr" data-act="growHome"><img src="img/dt/construct-aware-2.webp" alt=""><span class="tx-t"><b>Grow</b><span>What I’m building: who I’m becoming, from here forward.</span></span></button></div>' +
      '<p class="ui-muted tx-n">Process works with what the past is still doing in you. Grow works with what you’re building from here. Each door opens onto its own set of practices. Nothing here counts or keeps score.</p></section>';
    if (App.sel.backupDue(s)) h += '<div class="ui-banner" role="status">You have entries that aren\'t in a backup yet. <button class="ui-link" data-act="nav" data-r="notebook">Save a copy</button></div>';
    function items(ids) { return ids.map(function (id) { var p = findP(id); return p ? '<button class="pr-item" data-act="nav" data-r="p/' + p.id + '"><span class="dot" aria-hidden="true"></span><span><b>' + md(p.title) + "</b><span>" + md(p.short.for) + "</span></span></button>" : ""; }).join(""); }
    h += weatherStrip();
    return shell("Practice", h);
  }
  function findP(id) { return C.practices.filter(function (p) { return p.id === id; })[0]; }
  function vP(id, deeper) {
    var p = findP(id); if (!p) return vMissing();
    var S = p.short, h = dkBan({ begin: "welcome", self: "notebook", others: "dignity", process: "process", grow: "grow" }[p.area] || "practice", p.title, ({ begin: "Begin here", self: "With yourself", others: "With others", process: "Process · what you carry", grow: "Grow · what you’re building" }[p.area]), true) + VZ().hero("p", id);
    h += '<div class="ui-seg" role="group" aria-label="Version"><button data-act="nav" data-r="p/' + id + '" aria-pressed="' + !deeper + '">Short version</button><button data-act="nav" data-r="p/' + id + '/deeper" aria-pressed="' + !!deeper + '">Go deeper</button></div>';
    if (!deeper) {
      h += '<div class="ui-card pr-short"><p><strong>What it\'s for.</strong> ' + md(S.for) + "</p><p><strong>When to use it.</strong> " + md(S.when) + "</p><ol>" + S.steps.map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + '</ol><p class="pg-q" style="margin-top:12px">' + md(S.say) + '</p></div>';
      h += '<div class="ui-row"><button class="ui-primary" data-act="startRun" data-id="' + id + '">' + (p.runner ? "Begin" : "Plan a small experiment") + "</button></div>";
    } else {
      var D = p.deeper, M = D.move;
      var parts = [["1 · What it teaches", "<p>" + md(D.teaches) + "</p>"], ["2 · Track", "<p>" + md(D.track) + "</p>"], ["3 · Before this", "<p>" + md(D.before) + "</p>"],
        ["4 · How it works", '<ul class="ui-list">' + D.how.map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + '</ul><p class="ui-note">' + md(D.misses) + "</p>"],
        ["5 · How to notice it", "<p>" + md(D.tell) + "</p>"],
        ["6 · The move", blocks(M.script) + "<p><strong>Principle.</strong> " + md(M.principle) + "</p><p><strong>Variation.</strong> " + md(M.v1) + "</p><p><strong>Variation.</strong> " + md(M.v2) + "</p>"],
        ["7 · A five-minute drill", "<p>" + md(D.drill) + "</p>"], ["8 · Where to use it", "<p>" + md(D.where) + "</p>"],
        ["9 · A small experiment", "<p><strong>Assumption.</strong> " + md(D.experiment.assumption) + "</p><p><strong>What I'll do.</strong> " + md(D.experiment.do) + "</p><p><strong>What would prove me wrong.</strong> " + md(D.experiment.wrong) + "</p><p><strong>Log.</strong> " + md(D.experiment.log) + "</p>"],
        ["10 · Remember", '<ul class="ui-list">' + D.recall.map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + '</ul><p class="ui-note">For memory only. Nothing is graded.</p>'],
        ["11 · Watch for", "<p>" + md(D.watch) + "</p>"]];
      h += parts.map(function (x, k) { return '<details class="ui-details"' + (k < 1 ? " open" : "") + "><summary>" + x[0] + "</summary>" + x[1] + "</details>"; }).join("");
      h += '<div class="ui-row" style="margin-top:16px"><button class="ui-primary" data-act="startRun" data-id="' + id + '">' + (p.runner ? "Begin" : "Plan a small experiment") + "</button></div>";
    }
    return shell(pick(p.title), h, { back: true });
  }
  function vSafety() { return shell(C.safety.title, dkBan("shelter", C.safety.title, "") + '<div class="sf-page">' + blocks(C.safety.body) + "</div>", { back: true }); }
  function vEarly() { return vReading(C.early.title, C.early.body, "", "early"); }

  /* ---------- runners ---------- */
  function draft(k, v) { if (!ui.run) return ""; if (v !== undefined) ui.run.d[k] = v; return ui.run.d[k] == null ? "" : ui.run.d[k]; }
  function field(k, label, opts) {
    opts = opts || {};
    var id = "f-" + k;
    return '<label for="' + id + '">' + md(label) + "</label>" + (opts.line ? '<input type="text" id="' + id + '" data-draft="' + k + '" value="' + esc(draft(k)) + '"' + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : "") + ">" : '<textarea id="' + id + '" data-draft="' + k + '"' + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : "") + ">" + esc(draft(k)) + "</textarea>");
  }
  function runNav(canBack, nextLabel, nextAct) {
    return '<div class="rn-nav">' + (canBack ? '<button data-act="runBack">Back</button>' : '<button data-act="runExit">Close</button>') + '<button class="ui-primary" data-act="' + (nextAct || "runNext") + '">' + esc(nextLabel || "Next") + "</button></div>";
  }
  function feelNote() { return '<p class="ui-muted rn-note">' + esc(C.feelNote) + ' <button class="ui-link" data-act="nav" data-r="safety">Where to turn</button></p>'; }
  function hashDay(k) { var n = 0; for (var i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) >>> 0; return n; }

  /* ---------- part 19: Process tabs (Be with it · Map a feeling · Walk the 8 steps · ACT) ---------- */
  var PT = [["process", "Be with it"], ["feel", "Map a feeling"], ["act", "Walk with ACT"]];
  function isPT(id) { return id === "arrive" || id === "walk" || PT.some(function (x) { return x[0] === id; }); }
  function ptBar(id) { return '<div class="ui-seg pt-seg" role="group" aria-label="Process">' + PT.map(function (x) { return '<button data-act="pTab" data-v="' + x[0] + '" aria-pressed="' + (x[0] === id || (id === "arrive" && x[0] === "process") || (id === "walk" && x[0] === "act")) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>"; }
  function PV(id) { return ((C.act || {}).pivots || []).filter(function (p) { return p.id === id; })[0]; }
  function todayK() { var n = new Date(), z = function (x) { return (x < 10 ? "0" : "") + x; }; return n.getFullYear() + "-" + z(n.getMonth() + 1) + "-" + z(n.getDate()); }
  function pvLens(a) {
    if (!a || !PV(a.pv)) return "";
    var i = a.lens.indexOf(": "), chip = i > 0 ? a.lens.slice(0, i) : PV(a.pv).n, txt = i > 0 ? a.lens.slice(i + 2) : a.lens;
    return '<button type="button" class="pv-lens hxl" data-act="pvOpen" data-v="' + a.pv + '" aria-label="ACT, ' + esc(chip) + ': open the pivot card">' + VZ().html("hexaflex", "mini:" + a.pv) + '<span><span class="pv-chip">ACT · ' + esc(chip) + "</span><span>" + md(txt) + "</span></span></button>";
  }
  var PCOL = { defusion: "#5f9e8f", acceptance: "#5f9e8f", presence: "#6f8fc4", self: "#6f8fc4", values: "#d9a441", action: "#d9a441" };
  function wkTool(a) {
    var pv = a && PV(a.pv); if (!pv) return "";
    var here = !!(ui.run && ui.run.d && ui.run.d.fromMap && (ui.run.d.mfAct || []).indexOf(a.pv) > -1);
    var i = a.lens.indexOf(": "), chip = i > 0 ? a.lens.slice(0, i) : pv.n, txt = i > 0 ? a.lens.slice(i + 2) : a.lens;
    return (here ? '<span class="wk-here">' + esc(C.feel.mf.pv.walkHere) + "</span>" : "") + '<details class="ui-details wk-tool" style="--c:' + PCOL[a.pv] + '"' + (here ? " open" : "") + '><summary><span class="wk-tsum">' + VZ().html("hexaflex", "mini:" + a.pv) + '<span><span class="pv-chip">Your tool · ' + esc(chip) + "</span><span>" + md(txt) + "</span></span></span></summary>" +
      '<div class="wk-tbody"><p class="pv-y">' + esc(pv.trap[0]) + " → " + esc(pv.pivot[0]) + ". " + md(pv.pivot[1]) + "</p>" + VZ().html("pivot", a.pv === "values" ? "values" : a.pv + ":walk") + '<p class="pv-m"><strong>Try.</strong> ' + md(pv.move) + '</p><button type="button" class="ui-link" data-act="pvOpen" data-v="' + a.pv + '">Open the full card</button></div></details>';
  }
  function pvCard(id, full) {
    var p = PV(id); if (!p) return "";
    return '<article class="pv-card" data-pv="' + id + '"><p class="ui-eyebrow">' + esc(p.tag) + "</p><h3>" + esc(p.n) + "</h3>" +
      '<div class="pv-tp"><div class="pv-t"><small>The trap</small><b>' + esc(p.trap[0]) + "</b><p>" + md(p.trap[1]) + '</p></div><div class="pv-p"><small>The pivot</small><b>' + esc(p.pivot[0]) + "</b><p>" + md(p.pivot[1]) + "</p></div></div>" +
      '<p class="pv-y">Redirects ' + esc(p.yearn) + '.</p><p class="pv-m"><strong>Try.</strong> ' + md(p.move) + "</p>" + (mode() === "b" && p.b ? '<p class="ui-note">' + md(p.b) + "</p>" : "") +
      (full ? '<details class="ui-details"><summary>Go deeper</summary><ul class="ui-list">' + p.deeper.map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + "</ul></details>" : "") + "</article>";
  }
  function pvSheet() {
    if (!ui.pvSheet || !PV(ui.pvSheet)) return "";
    return '<div class="pv-sheet" role="dialog" aria-modal="true" aria-label="' + esc(PV(ui.pvSheet).n) + '"><div class="pv-sh-in">' + VZ().html("pivot", ui.pvSheet) + pvCard(ui.pvSheet, true) + '<div class="ui-row"><button class="ui-primary" data-act="pvClose">Back to where I was</button></div></div></div>';
  }
  function dgIdx(name) { var r = -1; C.dignity.forEach(function (d, k) { if (d.name === name) r = k; }); return r; }
  function dgMini(names) {
    return (names || []).map(function (n) {
      var i = dgIdx(n); if (i < 0) return ""; var d = C.dignity[i];
      return '<div class="dg-mini"><img src="img/d-' + d.id + '.webp" alt="" loading="lazy" decoding="async"><div><b>' + esc(d.name) + "</b><p>" + md(d.gloss) + '</p><p class="dg-mq">' + md(d.question) + '</p><button type="button" class="ui-link" data-act="dgPeek" data-v="' + i + '">Open this element</button></div></div>';
    }).join("");
  }
  /* what carries into a tab: the map you just made, or a map you saved today */
  function carryIn(v) {
    var P = ui.prun || {}, src = P.feel && P.feel.step >= 1 ? P.feel.d : (P.walk ? P.walk.d : null), d = {};
    if (!src) {
      var es = (ST().entries || []).filter(function (e) { return e.kind === "feel" && e.date === todayK() && e.data && (e.data.feelings || []).length; });
      var e = es[es.length - 1];
      if (e) { var ci = -1; C.feel.clusters.forEach(function (c, k) { if (c.n === e.data.cluster) ci = k; }); src = { cluster: ci > -1 ? String(ci) : "", feelings: e.data.feelings || [], need: e.data.need || "", dignity: e.data.dignity || [], sentence: e.data.sentence || "", world: e.data.world || "" }; }
    }
    if (!src) return d;
    if (v === "walk") { ["cluster", "feelings", "need", "needs", "dignity", "sentence", "world", "look", "root", "rises", "firstWords", "n1", "n2", "brace", "rootCluster", "what", "move"].forEach(function (k) { if (src[k] != null && src[k] !== "") d[k] = Array.isArray(src[k]) ? src[k].slice() : src[k]; }); d.fromMap = 1; }
    if (v === "act" && (src.dignity || []).length) d.pValueEl = src.dignity[0];
    return d;
  }
  function runWalk(p, R) {
    var WALK = C.feel.walk, k = R.step, w = WALK[k];
    if (!w) {
      return '<p class="rn-step">Close gently · <button type="button" class="ui-link wk-all" data-act="wkHome">All eight steps</button></p>' + field("carried", "What I carried out") + field("surprised", "What surprised me") + field("body", "One word for my body", { line: true }) + '<div class="rn-nav"><button data-act="runBack">Back</button><button class="ui-primary" data-act="saveFeel" data-walk="1">Save the walk</button></div>';
    }
    var a = w.act || {}, items = w.d.concat(a.add || []), watch = [w.w, a.w_add].filter(Boolean).join(" ");
    var h = '<p class="rn-step">Step ' + (k + 1) + " of " + WALK.length + ' · <button type="button" class="ui-link wk-all" data-act="wkHome">All eight steps</button></p><h2>' + md(w.n) + "</h2>" + wkTool(a) + '<p class="rn-big" style="font-size:20px">' + md(w.i) + "</p>";
    if (k === 1 && (draft("sentence") || (draft("feelings") || []).length)) h += mfWalkCard(1) || '<div class="ui-card flat wk-from"><small>From your map</small><p>' + esc(draft("sentence") || (draft("feelings") || []).join(", ")) + "</p></div>";
    if (k > 1) h += mfWalkCard(k);
    if (watch) h += '<p class="ui-note"><strong>Watch for.</strong> ' + md(watch) + "</p>";
    h += '<ul class="ui-list">' + items.map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + '</ul><p class="pg-q">' + md(w.s) + '</p><p class="ui-muted">' + md(w.r) + "</p>";
    if (k === 6) {
      var dg = draft("dignity") || [];
      h += '<div class="ui-card flat wk-two"><p class="ui-eyebrow">Both sides of dignity' + (dg.length ? " · " + esc(dg.join(", ")) : "") + "</p>" + field("honorsMine", "What honors my dignity here", { line: true }) + field("honorsTheirs", "What honors theirs", { line: true }) + "</div>";
    }
    if (k === 0 && !draft("arrived")) return h + '<div class="ui-card flat"><p><strong>Check:</strong> can you feel your feet and speak in full sentences?</p><div class="ui-row"><button class="ui-primary" data-act="pickDraft" data-k="arrived" data-v="1">Yes, I\'m here</button><button data-act="pickDraft" data-k="notyet" data-v="1">Not yet</button></div>' + (draft("notyet") ? "<p>Stay here. Feet down, breathe out slowly, name five things you see. It's fine to stop for today.</p>" : "") + "</div>" + '<div class="rn-nav"><button data-act="runExit">Stop here</button></div>';
    return h + runNav(k > 0, k === WALK.length - 1 ? "Close" : "Next step");
  }
  function actPanel() {
    var A = C.act, id = ui.actSel, pl;
    if (id && PV(id)) { pl = A.pillars.filter(function (x) { return x.pv.indexOf(id) > -1; })[0];
      return '<section class="act-pn pl-' + pl.id + '"><p class="act-pl"><b>' + esc(pl.n) + "</b> · " + md(pl.x) + "</p>" + pvCard(id, true) + VZ().html("pivot", id) + "</section>"; }
    if (ui.actPl) { pl = A.pillars.filter(function (x) { return x.id === ui.actPl; })[0];
      if (pl) return '<section class="act-pn pl-' + pl.id + '"><h3>' + esc(pl.n) + "</h3><p>" + md(pl.x) + '</p><div class="ui-row">' + pl.pv.map(function (k) { return '<button type="button" class="ui-chip" data-act="actSel" data-v="' + k + '">' + esc(PV(k).n) + "</button>"; }).join("") + "</div></section>"; }
    return "";
  }
  function actFill() {
    var el = document.getElementById("act-panel"); if (!el) return;
    el.innerHTML = actPanel(); try { VZ().mount(el); } catch (x) {}
    var f = document.querySelector(".hx"); if (f) f.setAttribute("data-pl", ui.actSel ? "" : (ui.actPl || ""));
    document.querySelectorAll(".act-k").forEach(function (b) { b.setAttribute("aria-pressed", String(!ui.actSel && ui.actPl === b.getAttribute("data-v"))); });
  }
  document.addEventListener("psydev:pivot", function (ev) { ui.actSel = ev.detail && ev.detail.id || null; ui.actPl = null; actFill(); });
  function actHome() {
    var A = C.act;
    var h = VZ().html("hexaflex", "") + '<div class="act-key" role="group" aria-label="The three groups">' + A.pillars.map(function (pl) { return '<button type="button" class="act-k pl-' + pl.id + '" data-act="plSel" data-v="' + pl.id + '" aria-pressed="' + (!ui.actSel && ui.actPl === pl.id) + '"><span class="act-sw" aria-hidden="true"></span>' + esc(pl.n) + "</button>"; }).join("") + "</div>" +
      '<div id="act-panel" aria-live="polite">' + actPanel() + "</div>";
    h += '<p class="rn-big" style="font-size:22px">' + md(A.lead) + "</p><p>" + md(A.when) + "</p>";
    var WALK = C.feel.walk, W = (ui.prun || {}).walk;
    h += '<section class="wk-path"><h3>The walk: eight steps</h3><p class="ui-muted">The steps are what you walk. Each one hands you a tool from the sky view; the small numbers beside its circles show which steps use it.</p><ol class="wk-ol">' + WALK.map(function (w, i) {
      var pv = PV((w.act || {}).pv); return '<li class="wk-st' + (W && W.step === i ? " now" : "") + '"><span class="wk-n" aria-hidden="true">' + (i + 1) + '</span><span class="wk-nm">' + md(w.n) + (W && W.d && W.d.fromMap && W.d.look && (i === 1 || i === 4) ? '<small class="wk-done">✓ done in your map</small>' : "") + "</span>" + (pv ? '<button type="button" class="wk-tl" data-act="wkTool" data-v="' + pv.id + '" style="--c:' + PCOL[pv.id] + '" aria-label="Step ' + (i + 1) + " tool: " + esc(pv.n) + '. Show it on the sky view"><span class="act-sw" aria-hidden="true"></span>' + esc(pv.n) + "</button>" : "") + "</li>"; }).join("") + "</ol></section>";
    h += '<div class="ui-row" style="margin-top:12px"><button class="ui-primary" data-act="wkBegin" style="flex:1">' + (W && W.step > 0 ? "Continue the walk · step " + Math.min(W.step + 1, WALK.length) : "Begin the walk") + "</button></div>";
    h += '<details class="ui-details"><summary>Why pivot instead of fix</summary>' + A.why.map(function (y) { return "<h4>" + esc(y.h) + "</h4><p>" + md(y.x) + "</p>"; }).join("") + "</details>";
    return h + '<p class="wk-solo">Only want ACT, without a feeling to walk? <button type="button" class="ui-link" data-act="runNext">Practice the six tools on their own</button></p>';
  }
  /* ---------- part 38: Grow = weather and compassion + three six-turn tabs (part 21's four tabs retired) ---------- */
  var GTABS = ["ripen", "frame", "step"], GSET = { ripen: 1, frame: 1, step: 1 }, GROWK = { grow: 1, daily: 1, dignity: 1, chant: 1, life: 1, role: 1 };
  function GW() { return C.grow; }
  function gLens() { return ui.gLens || ST().settings.focus || ""; }
  function gSname(id) { var g = gStage(id); return id === "early" ? "Early self" : g ? pick(g.name) : id; }
  function gItems(ids) { return '<div class="g-items">' + ids.map(function (id) { var p = findP(id); return p ? '<button class="pr-item" data-act="nav" data-r="p/' + p.id + '"><span class="dot" aria-hidden="true"></span><span><b>' + md(p.title) + "</b><span>" + md(p.short.for) + "</span></span></button>" : ""; }).join("") + "</div>"; }
  document.addEventListener("psydev:gw", function (ev) { ui.gw = ev.detail || null; if (ui.gw && (ui.gw.wT || ui.gw.sT)) ui.gwCarry = 1; });
  document.addEventListener("psydev:gwlens", function (ev) { if (ev.detail && ev.detail.id) ui.gLens = ev.detail.id; });
  document.addEventListener("psydev:mfturn", function (ev) { var s = ev.detail && ev.detail.set; if (!GSET[s]) return; ui.gSel = ui.gSel || {}; ui.gEx = ui.gEx || {}; ui.gSel[s] = ev.detail.id || GW().tabs[s].pv.list[0].id; ui.gEx[s] = "held"; gFill(s); });
  function vGrowHome() { var G = GW(); return shell("Grow", dkBan("grow", "Grow", "What you’re building") + '<p class="ui-eyebrow">' + esc(G.eyebrow) + '</p><h2 class="ts-h">' + esc(G.title) + "</h2>" + VZ().html("gcomp", ""), { back: true }); }
  function gCtxBar() {
    var G = GW(), w = ui.gw, L = gLens(), set = w && (w.wT || w.sT);
    return '<div class="gw-ctx" role="status"><span>' + esc(G.ctx.label) + ": <b>" + esc(w && w.wT ? w.wname : G.ctx.none) + "</b></span>" + (L ? '<span class="gw-sep" aria-hidden="true">·</span><span>' + esc(gSname(L)) + " " + esc(G.ctx.lens) + "</span>" : "") + (w && w.sT ? '<span class="gw-sep" aria-hidden="true">·</span><b>' + esc(w.stanceName) + "</b>" : "") + (set || ui.gLens ? '<button type="button" class="ui-link" data-act="gReset">' + esc(G.ctx.reset) + "</button>" : "") + "</div>";
  }
  function gtBar(tab) { return '<div class="ui-seg pt-seg gw-tabs" role="group" aria-label="Grow">' + GTABS.map(function (k) { return '<button data-act="gTab" data-v="' + k + '" aria-pressed="' + (k === tab) + '">' + esc(GW().tabs[k].t) + "</button>"; }).join("") + "</div>"; }
  function gShell(tab, body, small) { var G = GW(); return shell("Grow", dkBan("grow", "Grow", "What you’re building", !!small) + '<p class="pt-lead">' + md(G.lead2) + '</p><button class="ui-link pt-home" data-act="growHome" data-keep="1">' + esc(G.back) + "</button>" + gCtxBar() + gtBar(tab) + body, { back: true }); }
  function gVwBar(tab, v) { var Vw = GW().view; return '<div class="ui-seg mf-vw" role="group" aria-label="' + esc(GW().tabs[tab].t) + '">' + [["turns", Vw[0]], ["prac", Vw[1]]].map(function (x) { return '<button data-act="gView" data-t="' + tab + '" data-v="' + x[0] + '" aria-pressed="' + (v === x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>"; }
  function gLensRow() { var L = gLens(); return '<div class="wf-row" role="group" aria-label="Grow’s lens: choose a stage">' + GORD.map(function (id) { return '<button type="button" class="wf-s" data-act="gLens" data-v="' + id + '" aria-pressed="' + (L === id) + '"><span class="wf-img"><img class="o4-dy" src="img/st-' + id + '.webp" alt="" loading="lazy" decoding="async"><img class="o4-nt" src="img/st-' + id + '-n.webp" alt="" loading="lazy" decoding="async"></span><span class="wf-n">' + esc(gSname(id)) + "</span></button>"; }).join("") + "</div>"; }
  function gHeadCard(tab) {
    var T = GW().tabs[tab], L = gLens(), gc = ({ ripen: "#7C9A7A", frame: "#4F6882", step: "#B86B52" })[tab];
    var h = '<section class="gw-head" style="--gc:' + gc + '"><p class="ui-eyebrow">' + esc(T.sub) + '</p><h2 class="gw-ht">' + esc(T.t) + '</h2><p class="gw-line">' + md(T.line) + '</p><p class="gw-thesis">' + esc(T.thesis) + "</p>" + gLensRow();
    h += '<p class="gw-note">' + (L ? md(T.notes[L]) + (tab === "ripen" ? ' <button class="ui-link" data-act="nav" data-r="stage/' + L + '/glance">The ' + esc(gSname(L)) + "’s gifts and shadows</button>" : "") : esc(GW().stageSub)) + "</p>";
    return h + '<details class="ui-details"><summary>Where this comes from</summary><p>' + esc(T.src) + '.</p><p class="ui-note">' + esc(T.note) + "</p></details></section>";
  }
  function gWhere(x) { var g = x.go; if (!g) return ""; if (g.kind === "run") return g.lab; if (g.kind === "p") { var p = findP(g.id); return p ? "Practice: " + pick(p.title).replace(/[*_]/g, "") + "." : ""; } return "On your stage page: its gifts and shadows."; }
  function gGoBtn(x) {
    var g = x.go; if (!g) return "";
    if (g.kind === "run") return '<button type="button" class="ui-primary" data-act="gRun" data-v="' + g.step + '">Open See what’s running you</button>';
    if (g.kind === "p") { var p = findP(g.id); return p ? '<button type="button" class="ui-primary" data-act="nav" data-r="p/' + p.id + '">Open ' + esc(pick(p.title).replace(/[*_]/g, "")) + "</button>" : ""; }
    var L = gLens(); return L ? '<button type="button" class="ui-primary" data-act="nav" data-r="stage/' + L + '/glance">Open the ' + esc(gSname(L)) + "</button>" : "";
  }
  function gPanel(tab) {
    var T = GW().tabs[tab], PVc = T.pv; ui.gSel = ui.gSel || {}; ui.gEx = ui.gEx || {};
    var x = PVc.list.filter(function (y) { return y.id === ui.gSel[tab]; })[0] || PVc.list[0], sh = ui.gEx[tab] === "turn", ex = x.ex, where = gWhere(x);
    var h = '<h3 class="mfx-ph">' + esc(x.t) + '</h3><p class="gw-tag">' + esc(x.tag) + '</p><p class="ui-eyebrow">' + esc(x.metaT) + "</p>" + VZ().html("mfmeta", x.id);
    h += '<div class="mfx-cards" style="--c:' + x.c + '"><div class="mfx-card mfx-c1"><small>' + esc(PVc.cards[0]) + "</small><b>" + esc(x.held.join(" ")) + "</b><p>" + esc(x.heldD) + '</p></div><div class="mfx-card mfx-c2"><small>' + esc(PVc.cards[1]) + "</small><b>" + esc(x.q) + "</b>" + (where ? '<p class="ui-muted">' + esc(where) + "</p>" : "") + '</div><div class="mfx-card mfx-c3"><small>' + esc(PVc.cards[2]) + "</small><b>" + esc(x.opens.join(" ")) + "</b><p>" + esc(x.opensD) + "</p></div></div>";
    h += "<p>" + esc(x.x) + "</p>";
    h += '<div class="mfx-shift"><p class="ui-eyebrow" style="margin:0">' + esc(PVc.shiftH) + '</p><div class="ui-seg" role="group" aria-label="' + esc(PVc.shiftH) + '" style="margin-top:8px">' + PVc.shiftTabs.map(function (t, i) { var v = i ? "turn" : "held"; return '<button data-act="gEx" data-t="' + tab + '" data-v="' + v + '" aria-pressed="' + ((sh ? "turn" : "held") === v) + '">' + esc(t) + "</button>"; }).join("") + "</div><q>" + esc(sh ? ex[2] : ex[0]) + '</q><p class="mfx-path">' + esc(sh ? ex[3] : ex[1]) + '</p><p class="ui-note" style="margin:6px 0 0">' + esc(PVc.exNote) + "</p></div>";
    return h + '<div class="gw-try"><p class="ui-eyebrow" style="margin:0">Try it</p><p>' + esc(x.tryIt) + "</p>" + gGoBtn(x) + "</div>";
  }
  function gTurns(tab) {
    var PVc = GW().tabs[tab].pv; ui.gSel = ui.gSel || {}; if (!ui.gSel[tab]) ui.gSel[tab] = PVc.list[0].id; var s = ui.gSel[tab];
    var h = '<p class="mfx-tlead">' + esc(PVc.viewLead) + "</p>" + VZ().html("mfhex", tab + "/nav:" + s);
    h += '<div class="mfx-pills" role="group" aria-label="The six turns">' + PVc.list.map(function (x, i) { return '<button type="button" class="mfx-pill" data-act="gSel" data-t="' + tab + '" data-v="' + x.id + '" aria-pressed="' + (s === x.id) + '" style="--c:' + x.c + '"><b>' + (i + 1) + "</b>" + esc(x.held.join(" ")) + " → " + esc(x.opens.join(" ")) + "</button>"; }).join("") + "</div>";
    return h + '<div id="gwx-panel-' + tab + '" aria-live="polite">' + gPanel(tab) + "</div>";
  }
  function gFill(tab) { var el = document.getElementById("gwx-panel-" + tab); if (!el) return; el.innerHTML = gPanel(tab); try { VZ().mount(el); } catch (x) {} document.querySelectorAll('.mfx-pill[data-act="gSel"][data-t="' + tab + '"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === ui.gSel[tab])); }); }
  function gSelect(tab, v) { ui.gSel = ui.gSel || {}; ui.gEx = ui.gEx || {}; var pg = document.querySelector('.mfx[data-arg^="' + tab + '/nav"] .mfx-pair[data-id="' + v + '"]'); if (pg) pg.dispatchEvent(new MouseEvent("click", { bubbles: true })); else { ui.gSel[tab] = v; ui.gEx[tab] = "held"; gFill(tab); } }
  function gStepPrac() { return '<p class="pt-what">' + md(GW().tabs.step.line) + "</p>" + GW().tabs.step.pracH.map(function (g) { return '<h3 class="gw-ph">' + esc(g[0]) + "</h3>" + gItems(g[1]); }).join(""); }
  function gOnStage() { return '<section class="gw-os"><h3 class="gw-ph">Who’s on stage</h3><p class="ui-muted">' + md(C.growTabs["g-stage"]) + "</p>" + VZ().html("onstage", "") + "</section>"; }
  function vGTab(tab) {
    ui.gView = ui.gView || {}; var v = tab === "ripen" ? "turns" : (ui.gView[tab] || "turns"); if (tab === "frame") { v = "turns"; ui.gView.frame = "turns"; }
    return gShell(tab, (tab !== "ripen" ? gVwBar(tab, v) : "") + (v === "prac" ? gStepPrac() : gHeadCard(tab) + gTurns(tab)));
  }
  function gMade() {
    var st = {}, has = function (k) { return String(draft(k) || "").trim() !== ""; };
    if (draft("role") || has("sent")) st.lens = "c";
    if (has("notice")) st.law = "c";
    if ((draft("aims") || []).length || has("brave")) st.aim = "c";
    if (has("hidden") || has("commitment")) st.brake = "c";
    if (has("test")) st.experiment = "c";
    var keys = Object.keys(st); if (!keys.length) return "";
    var main = ["experiment", "brake", "aim", "law", "lens"].filter(function (k) { return st[k]; })[0], P = GW().tabs.frame.pv;
    var lines = P.list.filter(function (x) { return st[x.id]; }).map(function (x) { return '<li style="--c:' + x.c + '">' + esc(x.held.join(" ")) + " → " + esc(x.opens.join(" ")) + "</li>"; }).join("");
    return '<div class="bw-made gw-made">' + VZ().html("mfhex", "frame/map:" + keys.map(function (k) { return k + "=c"; }).join(",") + ":" + main) + "<p>" + esc(GW().made.replace("{n}", keys.length)) + '</p><ul class="mf-pvs">' + lines + '</ul><button class="ui-link" data-act="gExplore" data-v="' + main + '">' + esc(GW().exploreBtn) + "</button></div>";
  }
  function gwData() { var w = ui.gw; if (!ui.gwCarry || !w || !(w.wT || w.sT)) return null; return { gweather: [w.wT ? w.wname : "", w.sT ? w.stanceName + " (tender " + w.t + ", fierce " + w.f + ")" : ""].filter(Boolean).join(" · "), gw: { w: w.w, t: w.t, f: w.f, stance: w.stance, lens: gLens() } }; }
  function gStormBanner() { return ui.gStorm ? '<div class="sys-carry gw-carry" role="note"><span>' + esc(GW().carry.replace("{w}", ui.gStorm)) + '</span><button type="button" data-act="gStormX" aria-label="Dismiss">×</button></div>' : ""; }
  function runAct(p, R) {
    var A = C.act, RUN = A.run, k = R.step;
    if (k === 0) return actHome();
    var s = RUN[k - 1];
    if (!s) {
      var rows = [["What’s happening", "pSitu"], ["The thought, framed", "pThought"], ["What I’m willing to feel", "pWilling"], ["What else is here", "pNotice"], ["The story it feeds", "pStory"], ["My direction", "pValue"], ["One small step", "pStep"]];
      return '<p class="rn-step">Close</p><p class="rn-big">' + md(A.close) + '</p><div class="ui-card pv-sum">' + rows.map(function (r) { var v = draft(r[1]); if (r[1] === "pThought" && v) v = "I’m having the thought that " + v; if (r[1] === "pValue" && draft("pValueEl")) v = draft("pValueEl") + (v ? " · " + v : ""); return v ? "<p><strong>" + esc(r[0]) + ".</strong> " + esc(v) + "</p>" : ""; }).join("") + '</div><div class="rn-nav"><button data-act="runBack">Back</button><button class="ui-primary" data-act="savePivot">Save</button></div>';
    }
    var pv = s.pv ? PV(s.pv) : null, pl = pv ? A.pillars.filter(function (x) { return x.pv.indexOf(s.pv) > -1; })[0] : null;
    var h = '<p class="rn-step">' + (pl ? esc(pl.n) + " · " : "") + "Step " + k + " of " + RUN.length + "</p>";
    if (pv) h += "<h2>" + esc(pv.n) + '</h2><p class="ui-muted pv-tag">' + esc(pv.tag) + "</p>" + VZ().html("pivot", s.pv + ":" + k) + "<p>" + md(pv.pivot[1]) + '</p><button type="button" class="ui-link" data-act="pvOpen" data-v="' + s.pv + '">More about this pivot</button>';
    if (s.k === "pValue") {
      h += '<p class="rn-big" style="font-size:20px">' + esc(s.q) + "</p>" + field("pValue", "In your words", { line: true, ph: s.ph });
    } else {
      h += field(s.k, s.q, { ph: s.ph });
    }
    if (s.k === "pThought") {
      var t = String(draft("pThought") || "").trim();
      h += '<div class="pv-frames" aria-live="polite">' + (t ? "<p>" + esc(t) + "</p><p>I’m having the thought that " + esc(t.charAt(0).toLowerCase() + t.slice(1)) + "</p><p>I notice I’m having the thought that " + esc(t.charAt(0).toLowerCase() + t.slice(1)) + "</p>" : "") + '</div><div class="ui-row"><button type="button" data-act="pvFrame">Put a frame around it</button></div>';
    }
    if (s.k === "pStory") h += '<p class="ui-note">You are the one noticing this story. The story is about you; it isn’t you.</p>';
    return h + runNav(true, k === RUN.length ? "Finish" : "Next");
  }

  function vRun(id) {
    var GALIAS = { "g-stage": "grow", "g-daily": "g-step", "g-others": "g-step" };
    if (GALIAS[id]) { ui.gView = ui.gView || {}; if (id !== "g-stage") ui.gView.step = "prac"; id = GALIAS[id]; }
    if (/^g-(ripen|frame|step)$/.test(id)) return vGTab(id.slice(2));
    var p = findP(id); if (!p) return vMissing();
    if (ui.peek && ui.peek.id === id) { ui.run = ui.peek; ui.peek = null; }
    if (!ui.run || ui.run.id !== id) ui.run = { id: id, step: 0, d: id === "walk" || id === "act" ? carryIn(id) : {} };
    var R = ui.run, body;
    switch (p.runner) {
      case "arrive": body = runArrive(p, R); break;
      case "feel": body = runFeel(p, R); break;
      case "life": body = runLife(p, R); break;
      case "daily": body = runDaily(p, R); break;
      case "dignity": body = runDignity(p, R); break;
      case "chant": body = runChant(p, R); break;
      case "process": body = runProcess(p, R); break;
      case "grow": body = runGrow(p, R); break;
      case "walk": body = runWalk(p, R); break;
      case "act": body = runAct(p, R); break;
      default: body = runExperiment(p, R);
    }
    if (id === "grow") { ui.gView = ui.gView || {}; ui.gView.frame = "prac"; return gShell("frame", gVwBar("frame", "prac") + (R.step === 0 ? '<p class="pt-what">' + md(C.growTabs.grow) + ' <button class="ui-link" data-act="nav" data-r="p/grow">About this practice</button></p>' : "") + body + (R.step === 0 ? gOnStage() : ""), R.step > 0); }
    if (isPT(id)) return shell("Process", dkBan("process", "Process", "What you carry from before", R.step > 0) + '<p class="pt-lead">' + md(C.processTabs.lead) + '</p><button class="ui-link pt-home" data-act="sysBack">‹ Three systems: what fits right now</button>' + sysBanner() + gStormBanner() + ptBar(id) + (R.step === 0 ? '<p class="pt-what">' + md(C.processTabs[id]) + ' <button class="ui-link" data-act="nav" data-r="p/' + id + '">About this practice</button></p>' : "") + body + pvSheet(), { back: true });
    return shell(pick(p.title), body, { back: true });
  }
  function runArrive(p, R) {
    var steps = p.short.steps;
    if (R.step >= steps.length) return '<p class="rn-step">Done</p><p class="rn-big">' + md(p.short.say) + '</p><div class="rn-nav"><button data-act="runExit">Close</button><button class="ui-primary" data-act="nav" data-r="practice">Back to Practice</button></div>';
    return '<p class="rn-step">Step ' + (R.step + 1) + " of " + steps.length + '</p><p class="rn-big">' + md(steps[R.step]) + "</p>" + runNav(R.step > 0, R.step === steps.length - 1 ? "I've arrived" : "Next");
  }
  /* ---------- part 31: Map a feeling in four screens, ending in a reveal (Greenberg · Hicks) ---------- */
  function MF() { return C.feel.mf; }
  function mfCl(i) { return C.feel.clusters[+i]; }
  function mfFamOf(word) { var r = -1; C.feel.clusters.forEach(function (c, k) { if (r < 0 && c.f.indexOf(word) > -1) r = k; }); return r; }
  function mfKind() { var c = draft("cluster") === "" ? null : mfCl(draft("cluster")); return c ? MF().looks[c.n] : ""; }
  function mfSeq() { return ["name", "under", "need", "reveal"]; }
  function mfList(a) { a = (a || []).map(function (x) { return String(x).toLowerCase(); }); return a.length < 2 ? (a[0] || "___") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
  function mfAnd(a) { a = a || []; return a.length < 2 ? (a[0] || "___") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
  /* the reading is worked out from what you noticed, never chosen as a label */
  function mfDerive() {
    var k = mfKind(), a = draft("n1"), b = draft("n2"), look = "", brace = "", rc = "";
    if (k === "armor" && a && b) { var line = a !== "n", ache = b !== "n"; look = line && ache ? "both" : ache ? "guard" : line ? "line" : "plain";
      if (ache) { var cnt = {}; (draft("root") || []).forEach(function (w) { var f = mfFamOf(w); if (f > -1) { var n = mfCl(f).n; cnt[n] = (cnt[n] || 0) + 1; } }); rc = (cnt.Fear || 0) > (cnt.Sadness || 0) ? "Fear" : (cnt.Sadness ? "Sadness" : (cnt.Fear ? "Fear" : "")); } }
    if (k === "fs" && a && b) look = a === "me" ? "verdict" : a === "both" || b === "y" ? "both" : "resp";
    if (k === "jl" && a && b) { if (a === "n" && b === "n") look = "open"; else if (a === "y" || b === "y") { look = "brace"; brace = b === "y" ? "much" : "shoe"; } else { look = "both"; brace = b === "l" ? "much" : "shoe"; } }
    if (k === "sur" && a) look = a === "n" ? "footing" : "turned";
    if (draft("rootCluster") !== rc && (draft("needs") || []).length) { draft("needs", []); draft("need", ""); draft("dignity", draft("dgPre") ? [draft("dgPre")] : []); }
    draft("look", look); draft("brace", brace); draft("rootCluster", rc);
  }
  function mfSig() {
    var k = mfKind(), L = draft("look");
    if (k === "armor") return L === "guard" ? "guard" : L === "both" ? "armorBoth" : L === "plain" ? "plainA" : "line";
    if (k === "fs") return L === "verdict" ? "verdict" : L === "both" ? "fsBoth" : "resp";
    if (k === "jl") return L === "open" ? "open" : L === "both" ? "jlBoth" : (draft("brace") || "shoe");
    return "footing";
  }
  function mfBoth() { var L = draft("look"); return L === "both" && (mfKind() === "armor" || mfKind() === "fs"); }
  function mfAche() { return mfKind() === "armor" && draft("n2") && draft("n2") !== "n"; }
  function mfBest() {
    var B = MF().best, c = mfCl(draft("cluster")), k = mfKind(), L = draft("look"), rc = draft("rootCluster");
    if (!c) return [];
    if (k === "armor") {
      var line;
      if (c.n === "Anger") { var w = draft("feelings") || [], ag = w.filter(function (x) { return B.agencyWords.indexOf(x) > -1; }).length, fa = w.filter(function (x) { return B.fairWords.indexOf(x) > -1; }).length; line = B[ag > fa ? "Anger.agency" : fa > ag ? "Anger.fair" : "Anger.mixed"]; }
      else line = B["Disgust.line"];
      if (L === "line" || L === "plain") return line;
      var root = rc ? (B[rc + ".root"] || []) : [];
      return L === "both" ? root.concat(line) : root;
    }
    if (k === "fs") return B[c.n + "." + L] || [];
    if (k === "jl") return L === "open" ? (B[c.n + ".open"] || []) : (B[draft("brace")] || []);
    return B["Surprise.footing"] || [];
  }
  function mfNeedGroups() {
    var c = mfCl(draft("cluster")), k = mfKind(), L = draft("look"), rc = draft("rootCluster");
    if (!c) return [];
    if (k === "armor" && (L === "guard" || L === "both") && rc) {
      var root = C.feel.clusters.filter(function (x) { return x.n === rc; })[0];
      return L === "both" ? [["For the softer layer", root.nd], ["For the line", c.nd]] : [["For what’s under it", root.nd]];
    }
    if (k === "jl" && L !== "open") {
      var ex = MF().extraNeeds[draft("brace")] || [], have = c.nd.map(function (n) { return n[0]; });
      return [["", ex.filter(function (n) { return have.indexOf(n[0]) < 0; }).concat(c.nd)]];
    }
    return [["", c.nd]];
  }
  function mfDgFor(needs) {
    var M = MF(), c = mfCl(draft("cluster")), k = mfKind(), L = draft("look"), out = [], pre = draft("dgPre");
    function add(x) { if (x && out.indexOf(x) < 0) out.push(x); }
    add(pre);
    var ov = null;
    if (c && k === "fs" && L === "verdict") ov = M.dgOver[c.n + ".verdict"];
    if (k === "jl" && L !== "open") ov = M.dgOver[draft("brace")];
    if (ov && (needs || []).length) ov.forEach(add);
    else (needs || []).forEach(function (n) { (M.needDg[n] || []).forEach(add); });
    if (k === "fs" && L === "both" && (needs || []).length) add("Acceptance of Identity");
    return out;
  }
  function mfDgPool() {
    var c = mfCl(draft("cluster")), pool = [];
    function add(x) { if (x && pool.indexOf(x) < 0) pool.push(x); }
    mfDgFor(draft("needs") || []).forEach(add);
    (draft("dignity") || []).forEach(add);
    if (c) c.dg.forEach(add);
    var rc = draft("rootCluster"); if (rc) C.feel.clusters.forEach(function (x) { if (x.n === rc) x.dg.forEach(add); });
    if (ui.mfAll) C.dignity.forEach(function (d) { add(d.name); });
    return pool;
  }
  function mfFill(t) {
    return t.replace(/\{w\}/g, mfList(draft("feelings"))).replace(/\{r\}/g, mfList(draft("root"))).replace(/\{n\}/g, mfAnd((draft("needs") || []).map(function (x) { return x.toLowerCase(); }))).replace(/\{d\}/g, mfAnd(draft("dignity") || []));
  }
  function mfSentence() {
    var M = MF(), sg = M.sig[mfSig()], s = mfFill(sg.s);
    if (draft("rises")) s += M.rises.suffix[draft("rises")] || "";
    if ((draft("firstWords") || []).length) s = M.first.replace("{f}", mfList(draft("firstWords"))) + s;
    return s;
  }
  function mfBecause() {
    var Q = MF().notice[mfKind()] || [], parts = [];
    Q.forEach(function (q) { var v = draft(q.id); if (v && q.say[v]) parts.push(q.say[v]); });
    return parts.length ? MF().reveal.because.replace("{a}", parts.join(", and ")) : "";
  }
  function mfOrd(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function mfPattern(el) {
    var since = new Date(); since.setDate(since.getDate() - 30);
    var z = function (x) { return (x < 10 ? "0" : "") + x; }, sk = since.getFullYear() + "-" + z(since.getMonth() + 1) + "-" + z(since.getDate());
    var c = mfCl(draft("cluster")), es = (ST().entries || []).filter(function (e) { var d = e.data || {}; return e.kind === "feel" && d.kind === "map" && e.date >= sk && (d.dignity || []).indexOf(el) > -1; });
    if (!es.length) return null;
    return { n: es.length + 1, same: c ? es.filter(function (e) { return e.data.cluster === c.n; }).length + 1 : 0, fam: c ? c.n.toLowerCase() : "" };
  }
  function mfLens(el) {
    var f = ST().settings.focus, L = MF().lens, D = C.dignity[dgIdx(el)];
    if (!f) return '<section class="mf-sec mf-lens"><h3>' + esc(L.h) + '</h3><p class="ui-muted">' + esc(L.none.replace("{el}", el)) + '</p><button class="ui-link" data-act="mfPeek" data-r="notebook">' + esc(L.noneBtn) + "</button></section>";
    var g = f === "early" ? C.earlyStage : C.stages.filter(function (x) { return x.id === f; })[0]; if (!g) return "";
    var tb = ([].concat((g.deeper || {}).dignity || []).filter(function (b) { return b.t === "table"; })[0] || { rows: [] }).rows.filter(function (r) { return String(r[0]).replace(/[*_]/g, "") === el; })[0];
    if (!tb) return "";
    var nm = pick(g.name), miss = String(tb[2]).replace(/[*_]/g, ""), n = D ? C.dignity.indexOf(D) + 1 : 0, tc = ((C.tryCards || {})[f] || {})[String(n)];
    return '<section class="mf-sec mf-lens"><h3>' + esc(L.h) + '</h3><p>' + esc(L.has.replace("{stage}", nm).replace("{el}", el)) + ": " + esc(miss.charAt(0).toLowerCase() + miss.slice(1)) + '.</p><p class="mf-try"><b>' + esc(tc && tc.name ? tc.name : L.try) + ".</b> " + md(tc && tc.text ? tc.text : tb[3]) + '</p><button class="ui-link" data-act="mfPeek" data-r="stage/' + f + '/deeper">' + esc(L.open.replace("{stage}", nm)) + "</button></section>";
  }
  function mfQ(q) {
    return '<fieldset class="mf-q"><legend>' + esc(q.q) + '</legend><div class="mf-qo">' + q.opts.map(function (o) { return '<button type="button" class="ui-chip" data-act="pickDraft" data-k="' + q.id + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (draft(q.id) === o[0]) + '">' + esc(o[1]) + "</button>"; }).join("") + "</div></fieldset>";
  }
  function mfNav(label) { return '<div class="rn-nav"><button data-act="runBack">Back</button><button class="ui-primary" data-act="mfNext">' + esc(label || "Next") + "</button></div>"; }

  /* part 34: the six turns of a map */
  function mfPivots() {
    var sig = mfSig(), st = {}, main = "";
    if ((draft("feelings") || []).length) st.name = "c";
    if (mfKind() === "armor") st.armor = (sig === "guard" || sig === "armorBoth") ? "c" : "k";
    if (mfKind() === "fs") st.verdict = (sig === "verdict" || sig === "fsBoth") ? "c" : "k";
    if (mfKind() === "jl") st.brace = sig === "open" ? "k" : "c";
    if ((draft("needs") || []).length) st.need = "c";
    if ((draft("dignity") || []).length) st.dignity = "c";
    ["armor", "verdict", "brace", "dignity", "need", "name"].some(function (id) { if (st[id] === "c") { main = id; return true; } return false; });
    return { st: st, main: main };
  }
  function mfPivotAct() {
    var P = mfPivots(), L = MF().pv.list, out = [];
    ["armor", "verdict", "brace", "dignity", "need", "name"].forEach(function (id) { if (P.st[id] === "c") L.forEach(function (x) { if (x.id === id) x.act.forEach(function (a) { if (out.indexOf(a) < 0) out.push(a); }); }); });
    return out;
  }
  function mfPivotSec() {
    var PV = MF().pv, P = mfPivots(), sig = mfSig(), dgs = draft("dignity") || [], arg = "map:" + Object.keys(P.st).map(function (k) { return k + "=" + P.st[k]; }).join(",") + ":" + P.main;
    var n = Object.keys(P.st).filter(function (k) { return P.st[k] === "c"; }).length, mi = PV.list.filter(function (x) { return x.id === P.main; })[0];
    var PCm = { defusion: "#5f9e8f", acceptance: "#5f9e8f", presence: "#6f8fc4", self: "#6f8fc4", values: "#d9a441", action: "#d9a441" };
    var lines = PV.list.filter(function (x) { return P.st[x.id]; }).map(function (x) {
      var t = P.st[x.id] === "k" ? x.check : (x.id === "dignity" && sig === "open" && x.crossH ? x.crossH : x.cross);
      t = mfFill(t || "").replace(/\{d\}/g, dgs.join(", "));
      return '<li class="' + (P.st[x.id] === "k" ? "chk" : "") + '" style="--c:' + PCm[x.act[0]] + '">' + esc(t) + "</li>";
    }).join("");
    var h = '<section class="mf-sec mf-pv"><h3>' + esc(PV.revH) + "</h3>" + VZ().html("mfhex", arg) + "<p>" + esc(PV.revSum.replace("{n}", n)) + (mi ? " " + esc(PV.revMain.replace("{held}", mi.held.join(" ")).replace("{opens}", mi.opens.join(" "))) : "") + '</p><ul class="mf-pvs">' + lines + '</ul><button class="ui-link" data-act="mfExplore" data-v="' + esc(P.main || "name") + '">' + esc(PV.exploreBtn) + "</button></section>";
    var held = mfFill(PV.held[sig] || "I’m {w}.");
    h += '<section class="mf-sec"><h3>' + esc(PV.shiftH) + '</h3><p class="ui-muted">' + esc(PV.shiftSub) + '</p><div class="mf-flip' + (ui.mfTurn ? " turned" : "") + '"><div class="mf-fc"><div class="mf-face mf-held-f" aria-hidden="' + (!!ui.mfTurn) + '"><small>' + esc(PV.shiftFront) + "</small><p>“" + esc(held) + '”</p></div><div class="mf-face mf-open-f" aria-hidden="' + (!ui.mfTurn) + '"><small>' + esc(PV.shiftBack) + "</small><p>" + esc(draft("sentence") || "") + '</p></div></div></div><div class="ui-row"><button data-act="mfFlip" aria-pressed="' + (!!ui.mfTurn) + '">' + (ui.mfTurn ? "Turn it back" : "Turn the card") + "</button></div></section>";
    return h;
  }

  /* part 35: the six-turns view */
  function mfVwBar() { var V = MF().pv.view; return '<div class="ui-seg mf-vw" role="group" aria-label="Map a feeling">' + [["map", V[0]], ["turns", V[1]]].map(function (x) { return '<button data-act="mfView" data-v="' + x[0] + '" aria-pressed="' + ((ui.mfView || "map") === x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>"; }
  var MFPC = { defusion: "#5f9e8f", acceptance: "#5f9e8f", presence: "#6f8fc4", self: "#6f8fc4", values: "#d9a441", action: "#d9a441" };
  function tpS(set) { return set === "bw" ? { set: "bw", pv: C.feel.bw.pv, sel: "bwSel", ex: "bwEx", pre: "bw/", panel: "bwx-panel", first: "head" } : { set: "mf", pv: MF().pv, sel: "mfSel", ex: "mfEx", pre: "", panel: "mfx-panel", first: "name" }; }
  var BWWAY = { sense: "Track what you feel", tap: "Slow tapping", breath: "Breathe, and name it", arrive: "Pause and arrive" };
  function tpPanel(set) {
    var S = tpS(set), PVc = S.pv, x = PVc.list.filter(function (y) { return y.id === ui[S.sel]; })[0] || PVc.list[0], c = MFPC[x.act[0]], ex = x.ex || ["", "", "", ""], sh = ui[S.ex] === "turn";
    var h = '<h3 class="mfx-ph">' + esc(x.held.join(" ")) + " → " + esc(x.opens.join(" ")) + "</h3>";
    h += '<p class="ui-eyebrow">' + esc(x.metaT) + "</p>" + VZ().html("mfmeta", x.id);
    var where = set === "bw" ? "In Be with it: " + (BWWAY[x.way] || "") + "." : "Screen " + x.scr + " of the map.";
    h += '<div class="mfx-cards" style="--c:' + c + '"><div class="mfx-card mfx-c1"><small>' + esc(PVc.cards[0]) + "</small><b>" + esc(x.held.join(" ")) + "</b><p>" + esc(x.heldD) + '</p></div><div class="mfx-card mfx-c2"><small>' + esc(PVc.cards[1]) + "</small><b>" + esc(x.q) + '</b><p class="ui-muted">' + esc(where) + "</p></div>" + '<div class="mfx-card mfx-c3"><small>' + esc(PVc.cards[2]) + "</small><b>" + esc(x.opens.join(" ")) + "</b><p>" + esc(x.opensD) + "</p></div></div>";
    h += "<p>" + esc(x.x) + "</p>";
    h += '<div class="mfx-shift"><p class="ui-eyebrow" style="margin:0">' + esc(PVc.shiftH) + '</p><div class="ui-seg" role="group" aria-label="' + esc(PVc.shiftH) + '" style="margin-top:8px">' + PVc.shiftTabs.map(function (t, i) { var v = i ? "turn" : "held"; return '<button data-act="' + S.ex + '" data-v="' + v + '" aria-pressed="' + ((sh ? "turn" : "held") === v) + '">' + esc(t) + "</button>"; }).join("") + "</div><q>" + esc(sh ? ex[2] : ex[0]) + '</q><p class="mfx-path">' + esc(sh ? ex[3] : ex[1]) + '</p><p class="ui-note" style="margin:6px 0 0">' + esc(PVc.exNote) + "</p></div>";
    h += '<div class="mfx-acts">' + (set === "bw" && x.way ? '<button type="button" class="ui-primary" data-act="bwTry" data-v="' + x.way + '">' + esc(PVc.tryIt + ": " + (BWWAY[x.way] || "")) + "</button>" : "") + '<span class="ui-muted">In the walk:</span>' + x.act.map(function (a) { var p = PV(a); return p ? '<button type="button" class="mfx-actb" style="--c:' + MFPC[a] + '" data-act="pvOpen" data-v="' + a + '">' + esc(p.n) + " ›</button>" : ""; }).join("") + "</div>";
    return h;
  }
  function tpView(set) {
    var S = tpS(set), PVc = S.pv; if (!ui[S.sel]) ui[S.sel] = S.first;
    var h = '<p class="mfx-tlead">' + esc(PVc.viewLead) + "</p>" + VZ().html("mfhex", S.pre + "nav:" + ui[S.sel]);
    h += '<div class="mfx-pills" role="group" aria-label="The six turns">' + PVc.list.map(function (x, i) { return '<button type="button" class="mfx-pill" data-act="' + S.sel + '" data-v="' + x.id + '" aria-pressed="' + (ui[S.sel] === x.id) + '" style="--c:' + MFPC[x.act[0]] + '"><b>' + (i + 1) + "</b>" + esc(x.held.join(" ")) + " → " + esc(x.opens.join(" ")) + "</button>"; }).join("") + "</div>";
    return h + '<div id="' + S.panel + '" aria-live="polite">' + tpPanel(set) + "</div>";
  }
  function tpFill(set) {
    var S = tpS(set), el = document.getElementById(S.panel); if (!el) return;
    el.innerHTML = tpPanel(set); try { VZ().mount(el); } catch (x) {}
    document.querySelectorAll('.mfx-pill[data-act="' + S.sel + '"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === ui[S.sel])); });
  }
  function tpSel(set, v) { var S = tpS(set), pg = document.querySelector('.mfx[data-arg^="' + S.pre + 'nav"] .mfx-pair[data-id="' + v + '"]'); if (pg) pg.dispatchEvent(new MouseEvent("click", { bubbles: true })); else { ui[S.sel] = v; ui[S.ex] = "held"; tpFill(set); } }
  function mfTurnPanel() { return tpPanel("mf"); }
  function mfTurns() { return tpView("mf"); }
  function mfPanelFill() { tpFill("mf"); }
  document.addEventListener("psydev:mfturn", function (ev) { if (ev.detail && GSET[ev.detail.set]) return; var set = ev.detail && ev.detail.set === "bw" ? "bw" : "mf", S = tpS(set); ui[S.sel] = ev.detail && ev.detail.id || S.first; ui[S.ex] = "held"; tpFill(set); });
  function bwVwBar() { var V = C.feel.bw.pv.view; return '<div class="ui-seg mf-vw" role="group" aria-label="Be with it">' + [["map", V[0]], ["turns", V[1]]].map(function (x) { return '<button data-act="bwView" data-v="' + x[0] + '" aria-pressed="' + ((ui.bwView || "map") === x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>"; }
  function bwMade() {
    var way = draft("way"), st = {}, main = "";
    if (way === "sense") { st.head = "c"; if (draft("okPlace") && draft("okPlace") !== "not yet") st.doses = "c"; if (draft("now")) st.finish = "c"; main = st.doses ? "doses" : "head"; }
    if (way === "tap") { st.rhythm = "c"; main = "rhythm"; }
    if (way === "breath") { st.breath = "c"; if (draft("word") || draft("word2")) st.head = "c"; main = "breath"; }
    var n = Object.keys(st).length; if (!n) return "";
    var B = C.feel.bw.pv, arg = "bw/map:" + Object.keys(st).map(function (k) { return k + "=c"; }).join(",") + ":" + main;
    var lines = B.list.filter(function (x) { return st[x.id]; }).map(function (x) { return '<li style="--c:' + MFPC[x.act[0]] + '">' + esc(x.held.join(" ")) + " → " + esc(x.opens.join(" ")) + "</li>"; }).join("");
    return '<div class="bw-made">' + VZ().html("mfhex", arg) + "<p>" + esc(B.revSum.replace("{n}", n)) + '</p><ul class="mf-pvs">' + lines + '</ul><button class="ui-link" data-act="bwExplore" data-v="' + main + '">' + esc(B.exploreBtn) + "</button></div>";
  }

  /* part 37: three systems, the outer doll of Process */
  document.addEventListener("psydev:sys", function (ev) { ui.sys = ev.detail || null; });
  function vProc() {
    var Sx = C.sys, cmp = ui.sysCmp || ""; ui.sysCmp = "";
    return shell("Process", dkBan("process", "Process", "What you carry from before") + '<p class="ui-eyebrow">' + esc(Sx.eyebrow) + '</p><h2 class="ts-h">' + esc(Sx.title) + "</h2>" + VZ().html("tsys", cmp ? "cmp:" + cmp : "") + pvSheet(), { back: true });
  }
  function sysBanner() {
    var c = ui.sysCarry; if (!c) return "";
    return '<div class="sys-carry" role="note"><span>' + esc(C.sys.banner) + ": <b>" + esc(c.title) + "</b>. " + esc(c.side.charAt(0).toUpperCase() + c.side.slice(1)) + '.</span><button type="button" data-act="sysX" aria-label="Dismiss">×</button></div>';
  }
  function sysData() { var s = ui.sys; if (!s || !s.touched) return null; return { balance: s.words + " · " + s.title, sys: { d: s.d, s: s.s, t: s.t, key: s.key } }; }
  function mfDignity() {
    var D = C.dignity, M = MF(), sel = draft("dgPick") === "" ? -1 : +draft("dgPick");
    var h = '<p class="rn-big">Which dignity feels touched?</p><div class="dr-ring mf-ring" role="group" aria-label="The ten elements. Choose one.">' + D.map(function (d, i) {
      var a = (-90 + i * 36) * Math.PI / 180, x = 50 + 40 * Math.cos(a), y = 49 + 40 * Math.sin(a);
      return '<button class="dr-m" data-act="pickDraft" data-k="dgPick" data-v="' + i + '" aria-pressed="' + (sel === i) + '" style="left:' + x.toFixed(2) + "%;top:" + y.toFixed(2) + '%"><img src="img/d-' + d.id + '.webp" alt=""><span>' + esc(d.name.replace(/^Acceptance of /, "").replace(/^Benefit of the Doubt$/, "Benefit of the doubt")) + "</span></button>";
    }).join("") + '<div class="dr-c" aria-live="polite">' + (sel > -1 ? "<b>" + esc(D[sel].name) + "</b><small>" + md(D[sel].gloss) + "</small>" : "<b>Dignity</b><small>Tap an element.</small>") + "</div></div>";
    if (sel < 0) return h;
    var d = D[sel], doors = M.doors[d.id] || {}, door = draft("door"), picked = draft("feelings") || [];
    h += '<div class="dg-mini mf-el"><img src="img/d-' + d.id + '.webp" alt=""><div><b>' + esc(d.name) + "</b><p>" + md(d.gloss) + '</p><p class="dg-mq">' + md(d.question) + '</p><button type="button" class="ui-link" data-act="dgPeek" data-v="' + sel + '">Read the whole element</button></div></div>';
    h += '<p class="rn-big mf-dq">' + esc(M.doorQ.replace("{el}", d.name)) + '</p><div class="mf-doors" role="group" aria-label="What your system does first">' + M.doorLabels.map(function (o) { return '<button class="rn-opt mf-door" data-act="pickDraft" data-k="door" data-v="' + o[0] + '" aria-pressed="' + (door === o[0]) + '"><b>' + esc(o[1]) + "</b><small>" + esc(o[2]) + "</small></button>"; }).join("") + "</div>";
    if (door && doors[door]) {
      h += '<p class="mf-wq">Which word is closest?</p><div class="ui-row mf-words">' + doors[door].map(function (w) { return '<button class="ui-chip" data-act="mfWord" data-v="' + esc(w) + '" aria-pressed="' + (picked.indexOf(w) > -1) + '">' + esc(w) + "</button>"; }).join("") + "</div>";
      h += '<div class="ui-row"><button class="ui-primary" data-act="mfDoorGo" data-v="' + sel + '" style="flex:1">Look under it</button></div>';
    }
    return h + '<p class="mf-other">None of these words? <button class="ui-link" data-act="mfFrom" data-v="' + sel + '">Use the whole wheel</button></p>';
  }
  function runFeel(p, R) { return mfVwBar() + (ui.mfView === "turns" ? mfTurns() : runFeelMap(p, R)); }
  function runFeelMap(p, R) {
    var CL = C.feel.clusters, M = MF(), seq = mfSeq();
    if (R.step >= seq.length) R.step = seq.length - 1;
    var scr = seq[R.step], c = draft("cluster") === "" ? null : CL[+draft("cluster")];
    if (scr !== "name" && (!c || !(draft("feelings") || []).length)) { R.step = 0; scr = "name"; }
    if (scr !== "name") mfDerive();
    if ((scr === "need" || scr === "reveal") && (!draft("look") || draft("look") === "turned" || (mfAche() && !(draft("root") || []).length))) { R.step = 1; scr = "under"; }
    if (scr === "reveal" && !(draft("needs") || []).length) { R.step = 2; scr = "need"; }

    /* 1 · Name it: the wheel and the words on one screen */
    if (scr === "name") {
      var seg = '<div class="ui-seg mf-seg" role="group" aria-label="Start with"><button data-act="pickDraft" data-k="start" data-v="feel" aria-pressed="' + (draft("start") !== "dignity") + '">Start with the feeling</button><button data-act="pickDraft" data-k="start" data-v="dignity" aria-pressed="' + (draft("start") === "dignity") + '">Start with dignity</button></div>';
      var why = '<details class="ui-details mf-why"><summary>' + esc(M.why.t) + '</summary><ul class="ui-list">' + M.why.x.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></details>";
      if (draft("start") === "dignity") return why + seg + mfDignity() + feelNote() + '<div class="rn-nav"><button data-act="runExit">Close</button></div>';
      var pre = draft("dgPre") || (draft("dignity") || [])[0], fw = draft("firstWords") || [];
      var h = (fw.length ? "" : why + seg) + '<p class="rn-step">1 of 4 · Name it</p><p class="rn-big">' + (fw.length ? "What did the surprise turn into?" : c ? "Which words are closest?" : "Which family of feeling is closest?") + "</p>" +
        (fw.length ? '<p class="ui-note mf-pre">It started as <b>' + esc(fw.join(", ").toLowerCase()) + '</b>. <button class="ui-link" data-act="mfUnturn">Go back to the surprise</button></p>' : "") +
        (pre && !fw.length && !c ? '<p class="ui-note mf-pre">Starting from <b>' + esc(pre) + '</b>. The families marked ◆ often show up when it’s missed.</p>' : "") +
        (VZ().feelWheel ? VZ().feelWheel(draft("cluster")) : "");
      if (c) {
        h += '<div class="mf-wordsbox"><p class="mf-fam"><b>' + esc(c.n) + "</b> · " + esc(c.q) + ' <span class="ui-muted">Tap the wheel to change.</span></p><div class="ui-row">' + c.f.map(function (f) { var on = (draft("feelings") || []).indexOf(f) > -1; return '<button class="ui-chip" data-act="toggleList" data-k="feelings" data-v="' + esc(f) + '" aria-pressed="' + on + '">' + esc(f) + "</button>"; }).join("") + "</div><p class=\"ui-muted mf-hint\">Choose as many as fit.</p></div>";
      } else {
        h += '<div class="rn-opts">' + CL.map(function (x, i) { var hi = pre && !fw.length && x.dg.indexOf(pre) > -1, off = fw.length && x.n === "Surprise"; return '<button class="rn-opt' + (hi ? " mf-hi" : "") + (off ? " mf-off" : "") + '" data-act="pickDraft" data-k="cluster" data-v="' + i + '" aria-pressed="false"' + (off ? " disabled" : "") + "><b>" + (hi ? "◆ " : "") + esc(x.n) + "</b><small>" + esc(x.q) + "</small></button>"; }).join("") + "</div>";
      }
      return h + feelNote() + '<div class="rn-nav"><button data-act="runExit">Close</button><button class="ui-primary" data-act="mfNext">Next</button></div>';
    }

    /* 2 · Look under it: what you notice, not a label */
    if (scr === "under") {
      var Qs = M.notice[mfKind()] || [], U = M.underQ, rt = draft("root") || [];
      var h2 = '<p class="rn-step">2 of 4 · Look under it</p><p class="mf-words-now">' + esc((draft("feelings") || []).join(", ")) + "</p>" + field("what", M.what.label, { line: true, ph: M.what.ph }) + Qs.map(mfQ).join("");
      if (mfAche()) h2 += '<div class="mf-q mf-under" role="group" aria-labelledby="mf-uq"><p class="mf-ql" id="mf-uq">' + esc(U.q) + ' <span class="ui-muted">' + esc(U.sub) + "</span></p>" + U.groups.map(function (g) { var o = M.drop.opts.filter(function (x) { return x[0] === g[0]; })[0]; return '<p class="mf-grp">' + esc(g[1]) + '</p><div class="ui-row">' + o[2].map(function (w) { return '<button type="button" class="ui-chip" data-act="toggleList" data-k="root" data-v="' + esc(w) + '" aria-pressed="' + (rt.indexOf(w) > -1) + '">' + esc(w) + "</button>"; }).join("") + "</div>"; }).join("") + "</div>";
      h2 += '<details class="ui-details mf-why"><summary>' + esc(M.whyQ.t) + "</summary><p>" + md(M.whyQ.x) + "</p></details>";
      if (mfKind() === "sur" && draft("n1") === "y") return h2 + '<p class="mf-turn">' + esc(M.q.sur.turned) + '</p><div class="rn-nav"><button data-act="runBack">Back</button><button class="ui-primary" data-act="mfTurn">Choose what it turned into</button></div>';
      return h2 + mfNav();
    }

    /* 3 · What it needs (and, on the verdict path, what rises) */
    if (scr === "need") {
      var best = mfBest(), picked = draft("needs") || [], two = mfBoth(), honored = mfSig() === "open", bracing = mfKind() === "jl" && !honored;
      var h3 = '<p class="rn-step">3 of 4 · What it needs</p><p class="rn-big">' + (two ? "Which needs land? Choose up to two." : "Which need lands?") + '</p><p class="ui-muted mf-fitkey"><span class="mf-dot" aria-hidden="true"></span> marks the ones that fit what you noticed.</p>';
      mfNeedGroups().forEach(function (g) {
        var list = g[1].slice().sort(function (a, b) { var ia = best.indexOf(a[0]), ib = best.indexOf(b[0]); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
        h3 += (g[0] ? '<p class="mf-grp">' + esc(g[0]) + "</p>" : "") + '<div class="rn-opts">' + list.map(function (n) { var fit = best.indexOf(n[0]) > -1; return '<button class="rn-opt' + (fit ? " mf-fit" : "") + '" data-act="mfNeed" data-v="' + esc(n[0]) + '" aria-pressed="' + (picked.indexOf(n[0]) > -1) + '"><b>' + (fit ? '<span class="mf-dot" aria-hidden="true"></span>' : "") + esc(n[0]) + (fit ? '<span class="sr-only"> (fits what you noticed)</span>' : "") + "</b><small>" + esc(n[1]) + "</small></button>"; }).join("") + "</div>";
      });
      var pool = mfDgPool(), dsel = draft("dignity") || [];
      h3 += '<p class="rn-big" style="font-size:20px">' + (honored ? "Which dignity is being honored?" : bracing ? "Which dignity is asking for room to land?" : "Which dignity is touched?") + "</p>" + (picked.length ? '<p class="ui-muted">Lit from the need you chose. Change it if it doesn’t fit.</p>' : '<p class="ui-muted">Choose a need and the dignity it touches lights up.</p>') +
        '<div class="ui-row">' + pool.map(function (g) { return '<button class="ui-chip" data-act="toggleList" data-k="dignity" data-v="' + esc(g) + '" aria-pressed="' + (dsel.indexOf(g) > -1) + '">' + esc(g) + "</button>"; }).join("") + "</div>" +
        (ui.mfAll ? "" : '<p class="mf-other"><button class="ui-link" data-act="mfAll">Show all ten elements</button></p>') + '<div class="dg-minis" aria-live="polite">' + dgMini(dsel) + "</div>";
      if (mfKind() === "fs" && (draft("look") === "verdict" || draft("look") === "both") && picked.length) {
        var RI = M.rises, nd = mfAnd(picked.map(function (x) { return x.toLowerCase(); }));
        h3 += '<fieldset class="mf-q mf-rises"><legend>' + esc(RI.q.replace("{need}", nd)) + '</legend><p class="ui-muted">' + esc(RI.sub) + '</p><div class="mf-looks">' + RI.opts.map(function (o) { return '<button type="button" class="rn-opt mf-opt" data-act="pickDraft" data-k="rises" data-v="' + o[0] + '" aria-pressed="' + (draft("rises") === o[0]) + '"><b>' + esc(o[1]) + "</b><small>" + esc(o[2]) + "</small></button>"; }).join("") + '</div><p class="ui-muted mf-src"><em>' + esc(RI.src) + "</em></p></fieldset>";
      }
      return h3 + mfNav(M.reveal.btn);
    }

    /* 4 · The reveal */
    var RV = M.reveal, LB = M.revLabels, sig = mfSig(), sg = M.sig[sig], hon = sig === "open", dgs = draft("dignity") || [], el = dgs[0] || "", D0 = C.dignity[dgIdx(el)];
    draft("sentence", mfSentence());
    var mv = M.moves[sig] || [], mk = Math.min(+draft("moveKind") || 0, mv.length - 1), mauto = mv[mk] ? mfFill(mv[mk][1]) : "";
    if (draft("move") === "" || draft("move") === draft("moveAuto")) draft("move", mauto);
    draft("moveAuto", mauto);
    var rows = [];
    if ((draft("firstWords") || []).length) rows.push(["", "It started as", draft("firstWords").join(", ")]);
    rows.push(["", LB.surface, (draft("feelings") || []).join(", ")]);
    rows.push(["it", LB.it, mfFill(M.reading[sig] || ""), mfBecause()]);
    if ((draft("root") || []).length && (sig === "guard" || sig === "armorBoth")) rows.push(["", LB.under, draft("root").join(", ")]);
    rows.push(["", hon ? LB.needH : LB.need, (draft("needs") || []).join(", ")]);
    if (draft("rises") && draft("rises") !== "notyet") rows.push(["", LB.rises, ((M.rises.opts.filter(function (o) { return o[0] === draft("rises"); })[0] || [])[1] || "")]);
    if (dgs.length) rows.push(["dg", hon ? LB.dgH : LB.dg, dgs.join(", ")]);
    var h4 = '<p class="rn-step">4 of 4 · ' + esc(RV.h) + '</p><p class="ui-eyebrow mf-tag">' + esc(sg.tag) + "</p>" + (draft("what") ? '<p class="mf-about">' + esc(draft("what")) + "</p>" : "") +
      '<ol class="mf-rev" aria-label="Your map">' + rows.map(function (r) { return '<li class="' + (r[0] ? "mf-r-" + r[0] : "") + '"><small>' + esc(r[1]) + "</small><span>" + esc(r[2]) + "</span>" + (r[3] ? "<em>" + esc(r[3]) + "</em>" : "") + (r[0] === "dg" && D0 ? '<img src="img/d-' + D0.id + '.webp" alt="" loading="lazy" decoding="async">' : "") + "</li>"; }).join("") + "</ol>";
    h4 += '<section class="mf-sec"><h3>' + esc(RV.meansH) + '</h3><p class="mf-ins">' + esc(sg.ins) + "</p>" + (D0 && !hon && M.elMean[D0.id] ? "<p>" + esc(M.elMean[D0.id]) + "</p>" : "") + '<p class="ui-muted">' + md(hon ? M.honoredLine : M.hicks) + "</p></section>";
    h4 += mfPivotSec();
    var pt = el ? mfPattern(el) : null, PT0 = M.pattern;
    if (pt) h4 += '<section class="mf-sec mf-pat"><h3>' + esc(PT0.h) + "</h3><p>" + esc(PT0.x.replace("{ord}", mfOrd(pt.n)).replace("{el}", el)) + (pt.same > 1 ? esc(PT0.under.replace("{k}", pt.same).replace("{fam}", pt.fam)) : "") + '.</p><button class="ui-link" data-act="dgPeek" data-v="' + dgIdx(el) + '">' + esc(PT0.see.replace("{el}", el)) + "</button></section>";
    if (el) h4 += mfLens(el);
    h4 += '<section class="mf-sec"><h3>' + esc(RV.moveH) + '</h3><p class="ui-muted">' + esc(RV.moveSub) + '</p><div class="ui-row" role="group" aria-label="Kind of move">' + mv.map(function (m, i) { return '<button class="ui-chip" data-act="pickDraft" data-k="moveKind" data-v="' + i + '" aria-pressed="' + (mk === i) + '">' + esc(m[0]) + "</button>"; }).join("") + "</div>" + field("move", "My move") + "</section>";
    var wsel = draft("worldId"), W0 = C.worlds.filter(function (w) { return w.id === wsel; })[0];
    h4 += '<details class="ui-details mf-world"' + (wsel ? " open" : "") + "><summary>" + md({ p: "Which state does this feel like? (optional)", b: "Which life state does this feel like? (optional)" }) + '</summary><div class="ui-row">' + C.worlds.map(function (w) { return '<button class="ui-chip" data-act="mfWorld" data-v="' + w.id + '" aria-pressed="' + (wsel === w.id) + '"><span lang="ja">' + esc(w.kanji) + "</span> " + esc(pick(w.name)) + "</button>"; }).join("") + "</div>" + (W0 ? '<p class="ui-note">' + md("Naming a world is not a verdict. Each contains all ten, Buddhahood included ([[mutual]]).") + ' <button class="ui-link" data-act="mfPeek" data-r="world/' + W0.id + '/glance">Open ' + esc(pick(W0.name)) + "</button></p>" : "") + "</details>";
    h4 += '<section class="mf-next"><h3>' + esc(RV.goH) + '</h3><p class="ui-muted">' + esc(sg.act) + '</p><div class="ui-row"><button data-act="walkIt" style="flex:1">Carry it to Walk with ACT</button></div>' + (D0 ? '<div class="ui-row"><button data-act="dgPeek" data-v="' + dgIdx(el) + '" style="flex:1">Read ' + esc(el) + "</button></div>" : "") + '<div class="ui-row"><button data-act="pTab" data-v="process" style="flex:1">Sit with it in Be with it</button></div></section>' + '<div class="rn-nav"><button data-act="runBack">Back</button><button class="ui-primary" data-act="saveFeel" data-walk="0">Save this map</button></div>';
    return h4;
  }
  function runLife(p, R) {
    if (R.step === 0) return '<p class="rn-step">Notice</p><p class="rn-big">' + md({ p: "Which state is closest right now?", b: "Which life state is closest right now?" }) + '</p>' + (VZ().petalPicker ? VZ().petalPicker(draft("world") || null) : "") + '<div class="rn-opts">' + C.worlds.map(function (w) { return '<button class="rn-opt" data-act="pickDraft" data-k="world" data-v="' + w.id + '" aria-pressed="' + (draft("world") === w.id) + '"><b><span lang="ja">' + esc(w.kanji) + "</span> " + md(w.name) + "</b><small>" + md(w.glance.line) + "</small></button>"; }).join("") + '</div><p class="ui-note">' + md("Not a verdict and not a score. Any state can arise at any time, and each contains all the others.") + "</p>" + runNav(false, "Next");
    var w = C.worlds.filter(function (x) { return x.id === draft("world"); })[0];
    if (R.step === 1) return '<p class="rn-step">Name</p><p class="rn-big">' + (w ? md(w.glance.notice) : "") + "</p>" + field("what", "What brought it on?") + field("body", "Where is it in your body?", { line: true }) + runNav(true, "Next");
    return '<p class="rn-step">Choose</p><p class="rn-big">' + (w ? md(w.glance.constructive) : "") + "</p>" + field("step", "One small action this moment asks for") + '<div class="rn-nav"><button data-act="runBack">Back</button><button class="ui-primary" data-act="saveLife">Save</button></div>';
  }
  function runDaily(p, R) {
    var k = App.sel.todayKey(), n = hashDay(k), el = C.dignity[(R.d.el != null ? +R.d.el : n % C.dignity.length)], stem = C.stems[(R.d.stem != null ? +R.d.stem : n % C.stems.length)];
    if (R.d.el == null) R.d.el = C.dignity.indexOf(el); if (R.d.stem == null) R.d.stem = C.stems.indexOf(stem);
    return '<p class="rn-step">Today · ' + esc(k) + '</p><div class="ui-card"><p class="ui-eyebrow">Today\'s element</p><h2>' + esc(el.name) + '</h2><p class="ui-muted">' + md(el.gloss) + '</p><p class="pg-q">' + md(el.question) + '</p><button class="ui-link" data-act="cycle" data-k="el" data-n="' + C.dignity.length + '">Choose another element</button></div>' +
      '<div class="ui-card"><p class="ui-eyebrow">Finish the sentence</p><p class="pg-q">' + esc(stem) + '</p><button class="ui-link" data-act="cycle" data-k="stem" data-n="' + C.stems.length + '">Another sentence</button></div>' +
      field("stem", "Your words") + field("note", "Anything else from today") + '<div class="rn-nav"><button data-act="runExit">Close</button><button class="ui-primary" data-act="saveDaily">Save today</button></div>';
  }

  function weekCardText(el) { var n = C.dignity.indexOf(el) + 1, f = ST().settings.focus || draft("ts"), tc = ((C.tryCards || {})[f] || {})[String(n)]; return tc ? tc.name + ": " + tc.text : ""; }
  function weekCard(el) {
    var n = C.dignity.indexOf(el) + 1, f = ST().settings.focus || draft("ts"), ids = ["early"].concat(C.stages.map(function (g) { return g.id; }));
    var pickRow = '<div class="wk-roles" role="group" aria-label="Whose card?">' + ids.map(function (id) { var g = id === "early" ? C.earlyStage : C.stages.filter(function (x) { return x.id === id; })[0]; return '<button class="ui-chip" data-act="pickDraft" data-k="ts" data-v="' + id + '" aria-pressed="' + (f === id) + '">' + esc(pick(g.name)) + "</button>"; }).join("") + "</div>";
    if (!f) return '<p class="ui-muted">Choose a role to see its card for this element. (Set a focus stage in your notebook and it will come up here on its own.)</p>' + pickRow;
    var tc = ((C.tryCards || {})[f] || {})[String(n)], g = f === "early" ? C.earlyStage : C.stages.filter(function (x) { return x.id === f; })[0];
    if (!tc || !g) return pickRow;
    var row = ([].concat((g.deeper || {}).dignity || []).filter(function (b) { return b.t === "table"; })[0] || { rows: [] }).rows[n - 1] || [];
    return '<button class="rn-opt wk-card" style="width:100%" data-act="pickDraft" data-k="toward" data-v="card" aria-pressed="' + (draft("toward") === "card") + '"><img src="img/dt/' + f + "-" + n + '.webp" alt=""><span><small>' + esc((ST().settings.focus ? "Your focus stage · " : "") + "The " + pick(g.name)) + "</small><b>" + esc(tc.name) + "</b><small>" + md(row[3] || tc.text) + "</small>" + (tc.notice ? "<small><em>" + esc(tc.notice) + "</em></small>" : "") + "</span></button>" + (ST().settings.focus ? "" : pickRow);
  }

  /* ---------- Process: be with it (one small question at a time) ---------- */
  function chips(k, opts, multi) { return '<div class="cm-chips" role="group">' + opts.map(function (o) { var on = multi ? (draft(k) || []).indexOf(o) > -1 : draft(k) === o; return '<button class="ui-chip" data-act="' + (multi ? "toggleList" : "pickDraft") + '" data-k="' + k + '" data-v="' + esc(o) + '" aria-pressed="' + on + '">' + esc(o) + "</button>"; }).join("") + "</div>"; }
  function calm(inner, stepTxt) { return '<div class="cm">' + (stepTxt ? '<p class="rn-step">' + esc(stepTxt) + "</p>" : "") + inner + "</div>"; }
  var PWAY = { sense: "Track what my body is doing", tap: "Slow tapping, side to side", breath: "Breathe, and name it" };
  function runProcess(p, R) {
    var core = ui.bwView === "turns" ? tpView("bw") : runProcessCore(p, R), w = ui.sysCarry && ui.sysCarry.rec === "be" ? ui.sysCarry.way : "";
    if (w && R.step === 0 && ui.bwView !== "turns") { var tag = '<span class="sug-t">Suggested by your balance</span>'; core = w === "arrive" ? core.replace('<button class="cm-way" data-act="pTab" data-v="arrive">', '<button class="cm-way sug" data-act="pTab" data-v="arrive">' + tag) : core.replace('<button class="cm-way" data-act="procWay" data-v="' + w + '">', '<button class="cm-way sug" data-act="procWay" data-v="' + w + '">' + tag); }
    return bwVwBar() + core;
  }
  function runProcessCore(p, R) {
    var way = draft("way"), nav = '<div class="rn-nav"><button data-act="runBack">Back</button><button class="ui-primary" data-act="runNext">Next</button></div>';
    if (R.step === 0 || !way) return calm('<p class="cm-q">You don’t have to solve anything right now.</p><p class="cm-s">Let’s be with it for a minute. Choose a way in.</p><div class="cm-ways">' +
      Object.keys(PWAY).map(function (k) { return '<button class="cm-way" data-act="procWay" data-v="' + k + '">' + esc(PWAY[k]) + "</button>"; }).join("") + '<button class="cm-way" data-act="pTab" data-v="arrive">Pause and arrive</button></div><div class="rn-nav"><button data-act="runExit">Close</button></div>');
    var S = {
      sense: [
        function () { return calm('<p class="cm-q">Where do you feel it most?</p>' + chips("where", ["head", "jaw", "throat", "chest", "belly", "hands", "legs", "everywhere", "I can’t tell"]) + nav, "1 of 6"); },
        function () { return calm('<p class="cm-q">What is it like?</p>' + chips("like", ["tight", "heavy", "hot", "buzzing", "hollow", "sharp", "numb", "shaky", "moving", "still"], true) + nav, "2 of 6"); },
        function () { return calm('<p class="cm-q">Stay with it for three slow breaths.</p><p class="cm-s">Just notice. Is it the same, stronger, softer, or moving?</p>' + chips("after", ["the same", "stronger", "softer", "moving", "not sure"]) + (draft("after") === "stronger" ? '<p class="cm-s cm-care">Let’s not go further into it. Put your feet on the floor and look around the room for a moment, then go on to the next step.</p>' : "") + nav, "3 of 6"); },
        function () { return calm('<p class="cm-q">Now find a place that feels neutral, or even OK.</p><p class="cm-s">Maybe your feet, your hands, your back against the chair, your breath at the nose.</p>' + chips("okPlace", ["feet", "hands", "back", "breath", "seat", "the room", "not yet"]) + nav, "4 of 6"); },
        function () { var hard = draft("where") || "the hard place", ok = draft("okPlace") && draft("okPlace") !== "not yet" ? draft("okPlace") : "the OK place";
          return calm('<p class="cm-q">Let your attention swing slowly between them.</p><p class="cm-s">A little time with ' + esc(hard) + ', then rest in ' + esc(ok) + '. Back and forth, a few times, at your own pace.</p><div class="cm-pend" aria-hidden="true"><span class="cm-a">' + esc(hard) + '</span><span class="cm-dot"></span><span class="cm-b">' + esc(ok) + "</span></div>" + nav, "5 of 6"); },
        function () { return calm('<p class="cm-q">How is it now?</p>' + chips("now", ["the same", "a little softer", "softer", "moved somewhere else", "not sure"]) + nav, "6 of 6"); }
      ],
      tap: [
        function () { return calm('<p class="cm-q">Cross your arms and rest your hands on your upper arms.</p><p class="cm-s">Tap left, then right, slowly, with the light. About a minute. Stop whenever you like. Keep your eyes open if that feels better.</p><div class="cm-tap' + (ui.paceOff ? " off" : "") + '" role="img" aria-label="Two lights that take turns, left then right, about once a second"><span class="cm-l"></span><span class="cm-r"></span></div><div class="ui-row" style="justify-content:center"><button data-act="procPace" aria-pressed="' + (!!ui.paceOff) + '">' + (ui.paceOff ? "Resume the light" : "Pause the light") + "</button></div>" + nav, "1 of 2"); },
        function () { return calm('<p class="cm-q">What do you notice now?</p>' + chips("tapAfter", ["calmer", "the same", "more stirred up", "sleepy", "not sure"]) + (draft("tapAfter") === "more stirred up" ? '<p class="cm-s cm-care">Then stop tapping. Feet on the floor, eyes on something steady in the room. That’s enough for now.</p>' : "") + nav, "2 of 2"); }
      ],
      breath: [
        function () { return calm('<p class="cm-q">Breathe out a little longer than you breathe in.</p><p class="cm-s">Tap the circle each time you breathe out. It follows your pace.</p>' + VZ().html("breath") + nav, "1 of 2"); },
        function () { return calm('<p class="cm-q">Name it in one word.</p>' + chips("word", ["scared", "angry", "sad", "ashamed", "lonely", "overwhelmed", "numb", "hurt"]) + field("word2", "Or your own word", { line: true }) + nav, "2 of 2"); }
      ]
    }[way] || [];
    if (R.step - 1 < S.length) return S[R.step - 1]();
    var bits = [draft("where"), (draft("like") || []).join(", "), draft("now") || draft("tapAfter"), draft("word2") || draft("word")].filter(Boolean);
    return calm('<p class="cm-q">Before you go</p>' + (bits.length ? '<p class="cm-s">You noticed: ' + esc(bits.join(" · ")) + ".</p>" : "") + '<p class="cm-s">Being with it, even for a minute, counts. Nothing had to be solved.</p>' + bwMade() + field("note", "One line for later (optional)") +
      feelNote() + '<div class="rn-nav"><button data-act="procWay" data-v="">Try another way</button><button class="ui-primary" data-act="saveProcess">Save</button></div><div class="ui-row"><button class="ui-link" data-act="runExit">Close without saving</button></div>');
  }

  /* ---------- Grow: see what's running you ---------- */
  var GORD = ["early", "diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"];
  function gStage(id) { return id === "early" ? C.earlyStage : C.stages.filter(function (x) { return x.id === id; })[0]; }
  function gTable(id) { var g = gStage(id), out = null; if (!g) return null; (g.understand || []).forEach(function (b) { if (/lives in you/i.test(b.h || "")) (b.body || []).forEach(function (x) { if (x.t === "table") out = x; }); }); return out; }
  function gPicks(id, k, label) {
    var t = gTable(id); if (!t) return "";
    return '<div class="gw-st"><p class="gw-h">' + esc(label) + '</p><div class="gw-rows">' + t.rows.map(function (r, i) {
      var row = String(r[0]).replace(/[*_]/g, "");
      return '<div class="gw-r"><span class="gw-k">' + esc(row) + "</span>" + ["g", "s"].map(function (gs) { var v = id + "|" + gs + "|" + i, on = (draft(k) || []).indexOf(v) > -1; return '<button class="gw-c gw-' + gs + '" data-act="toggleList" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + on + '"><small>' + (gs === "g" ? "Gift" : "Shadow") + "</small>" + md(gs === "g" ? r[1] : r[2]) + "</button>"; }).join("") + "</div>";
    }).join("") + "</div></div>";
  }
  function gTransition() {
    var picks = draft("gs") || [], st = {}; picks.forEach(function (v) { st[v.split("|")[0]] = 1; });
    var ids = Object.keys(st).sort(function (a, b) { return GORD.indexOf(a) - GORD.indexOf(b); });
    for (var i = 0; i + 1 < ids.length; i++) if (GORD.indexOf(ids[i + 1]) - GORD.indexOf(ids[i]) === 1) return [ids[i], ids[i + 1]];
    return null;
  }
  function gMoving(id) { var g = gStage(id), out = []; (g && g.understand || []).forEach(function (b) { if (/moving in and out/i.test(b.h || "")) out = b.body || []; }); return out; }
  function runGrow(p, R) {
    var f = gLens(); if (R.step === 0 && !draft("role") && f) draft("role", f);
    var role = draft("role"), nav = runNav(true, "Next");
    if (R.step === 0) return '<p class="rn-step">1 of 6 · Who’s on stage?</p><p class="rn-big">Which role is running this?</p><div class="gw-roles" role="group" aria-label="Roles">' + GORD.map(function (id) { var g = gStage(id); return '<button class="gw-role" data-act="pickDraft" data-k="role" data-v="' + id + '" aria-pressed="' + (role === id) + '"><img src="img/cast/' + id + '.webp" alt=""><span>' + esc(pick(g.name)) + "</span></button>"; }).join("") + "</div>" + runNav(false, "Next");
    var g = gStage(role), ix = GORD.indexOf(role);
    if (R.step === 1) {
      var nb = [GORD[ix - 1], GORD[ix + 1]].filter(Boolean);
      return '<p class="rn-step">2 of 6 · The ' + esc(pick(g.name)) + '</p><p class="rn-big">What’s active right now?</p><p class="ui-muted">Tap any gifts and shadows you can feel in this moment.</p>' + gPicks(role, "gs", "The " + pick(g.name)) +
        '<details class="ui-details"><summary>Also from the neighbouring roles</summary>' + nb.map(function (id) { return gPicks(id, "gs", "The " + pick(gStage(id).name)); }).join("") + "</details>" + nav;
    }
    if (R.step === 2) return '<p class="rn-step">3 of 6 · The sentence</p><p class="rn-big">What’s the sentence running you?</p>' + field("sent", "Start with “I must…”, “I can’t…”, “I have to…”, “I should…”", { line: true, ph: "I must…" }) + nav;
    if (R.step === 3) {
      var sx = String(draft("sent") || "").trim().replace(/[.!]+$/, ""), low = sx ? sx.charAt(0).toLowerCase() + sx.slice(1) : "";
      if (/^i /.test(low)) low = "I" + low.slice(1);
      return '<p class="rn-step">4 of 6 · Set it down where you can see it</p>' + (sx ? '<p class="gw-q">“' + esc(sx) + '.”</p><p class="gw-arrow" aria-hidden="true">↓</p><p class="gw-q gw-obj">“I’m holding a belief that ' + esc(low) + '.”</p><p class="ui-muted">Read the second one slowly, aloud if you can. Same belief; now you’re the one holding it.</p>' : '<p class="ui-muted">Go back and write the sentence, or carry on.</p>') +
        field("notice", "If it weren’t completely true, what might you notice, or try?") + nav;
    }
    if (R.step === 4) return '<p class="rn-step">5 of 6 · What is it for?</p><p class="rn-big">What is this pattern quietly aiming at?</p><p class="ui-muted">A pattern that holds you back is usually protecting something you value.</p>' + chips("aims", ["to belong", "to be safe", "to matter", "to be right", "to stay free", "to avoid shame", "to be loved", "to stay in control"], true) + field("brave", "A braver way to the same goal") + nav;
    if (R.step === 5) return '<p class="rn-step">6 of 6 · Map the immunity (optional)</p><p class="ui-muted">Kegan and Lahey’s four columns, then one safe test. Skip any box.</p>' + field("commitment", "1. What I’m committed to (the change I want)", { line: true }) + field("instead", "2. What I do, or don’t do, instead") + field("hidden", "3. If I imagine doing the opposite, what am I afraid of? So what am I also committed to?") + field("assumption", "4. The big assumption: “If I ___, then ___.”", { line: true }) + field("test", "One small, safe test this week", { line: true }) + nav;
    var tr = gTransition(), h = '<p class="rn-step">Before you go</p>';
    if (tr) h += gTrPanel(tr[0], tr[1]);
    var sx2 = String(draft("sent") || "").trim();
    h += (sx2 ? '<p class="gw-q gw-obj">“I’m holding a belief that ' + esc(sx2.charAt(0).toLowerCase() + sx2.slice(1).replace(/[.!]+$/, "")) + '.”</p>' : "") + gMade() + '<div class="rn-nav"><button data-act="runBack">Back</button><button class="ui-primary" data-act="saveGrow">Save</button></div><div class="ui-row"><button class="ui-link" data-act="runExit">Close without saving</button></div>';
    return h;
  }
  function gTrPanel(a, b) {
    var A = gStage(a), B = gStage(b), na = esc(pick(A.name)), nb = esc(pick(B.name)), D = (C.transitions || {})[a];
    var h = '<section class="ui-card gw-tr"><p class="ui-eyebrow">Between two roles</p><h2>Between the ' + na + " and the " + nb + '</h2><p>What you tapped comes from both. That swing is part of how change feels: people’s answers spread across neighbouring stages, and moving back and forth is not going backward.</p>';
    if (D) {
      h += VZ().html("swing", a);
    } else {
      h += '<details class="ui-details"><summary>Leaving the ' + na + "</summary>" + blocks(gMoving(a).slice(2)) + '</details><details class="ui-details"><summary>Arriving at the ' + nb + "</summary>" + blocks(gMoving(b).slice(0, 2)) + "</details>";
    }
    return h + '<div class="ui-row"><button class="ui-link" data-act="nav" data-r="stage/' + a + '/understand">The ' + na + '</button><button class="ui-link" data-act="nav" data-r="stage/' + b + '/understand">The ' + nb + '</button></div><p class="ui-note">' + (D ? "From your " + na + " deck B, Transitions as lived. " : "") + "Offered because of what you tapped; it isn’t a reading of you. " + TAGI() + "</p></section>";
  }
  function TAGI() { return '<span class="tg tg-i">Interpretation</span>'; }
  function runDignity(p, R) {
    if (R.step === 0) return '<p class="rn-step">Choose an element for the week</p>' + (VZ().stonePicker ? VZ().stonePicker(draft("el") === "" ? -1 : +draft("el")) : "") + '<div class="rn-opts">' + C.dignity.map(function (e, i) { return '<button class="rn-opt" data-act="pickDraft" data-k="el" data-v="' + i + '" aria-pressed="' + (String(draft("el")) === String(i)) + '"><b>' + esc(e.name) + "</b><small>" + md(e.gloss) + "</small></button>"; }).join("") + "</div>" + runNav(false, "Next");
    var e = C.dignity[+draft("el")] || C.dignity[0], P = (C.dignityPractice || {})[e.id] || { notice: [], toward: [] };
    var scene = VZ().html("dgscene", e.id);
    if (R.step === 1) return scene + '<p class="rn-step">' + esc(e.name) + ' · notice</p><p class="rn-big">Did any of these happen this week?</p><div class="ui-stack">' + P.notice.map(function (x, i) { var on = (draft("noticed") || []).indexOf(i) > -1; return '<button class="rn-opt" style="width:100%" data-act="toggleList" data-k="noticed" data-v="' + i + '" aria-pressed="' + on + '">' + md(x) + "</button>"; }).join("") + "</div>" + field("evidence", "What I noticed (a moment, words, what my body did)") + runNav(true, "Next");
    return scene + '<p class="rn-step">' + esc(e.name) + ' · one move toward it</p>' + weekCard(e) + '<div class="ui-stack">' + P.toward.map(function (x, i) { return '<button class="rn-opt" style="width:100%" data-act="pickDraft" data-k="toward" data-v="' + i + '" aria-pressed="' + (String(draft("toward")) === String(i)) + '">' + md(x) + "</button>"; }).join("") + "</div>" + field("own", "Or in your own words", { line: true }) + '<p class="pg-q" style="margin-top:14px">' + md(e.question) + '</p><div class="rn-nav"><button data-act="runBack">Back</button><button class="ui-primary" data-act="saveDignity">Save</button></div>';
  }
  function runChant(p, R) {
    var b = mode() === "b";
    if (R.step === 0) {
      var qs = [];
      var f = ST().settings.focus; if (f) { var g = C.stages.filter(function (x) { return x.id === f; })[0]; if (g) qs.push(["Your focus stage · " + g.name, pick(g.chant.hold)]); }
      C.worlds.slice(0, 10).forEach(function (w) { qs.push([pick(w.name), pick(w.chant.hold)]); });
      C.stages.forEach(function (g) { if (g.id !== f) qs.push(["The " + g.name, pick(g.chant.hold)]); });
      return '<p class="rn-step">' + (b ? "Chant with a question" : "Sit with a question") + '</p><p class="rn-big">Choose a question to hold, or write your own.</p>' + field("q", "Your question", { line: true }) +
        '<details class="ui-details"><summary>Choose from the Study pages</summary><div class="ui-stack">' + qs.map(function (q) { return '<button class="rn-opt" style="width:100%" data-act="pickQ" data-v="' + esc(q[1]) + '"><b>' + esc(q[0]) + "</b><small>" + esc(q[1]) + "</small></button>"; }).join("") + "</div></details>" +
        '<label for="f-min">Length</label><div class="ui-row" role="group" aria-label="Length in minutes">' + [5, 10, 15, 20, 30, 45, 60].map(function (m) { return '<button class="ui-chip" data-act="pickDraft" data-k="min" data-v="' + m + '" aria-pressed="' + (String(draft("min") || 10) === String(m)) + '">' + m + " min</button>"; }).join("") + "</div>" + runNav(false, "Begin", "chantStart");
    }
    if (R.step === 1) {
      var left = Math.max(0, (R.end || 0) - Date.now()), mm = Math.floor(left / 60000), ss = Math.floor(left % 60000 / 1000);
      return '<p class="rn-step">' + (b ? "Chanting" : "Sitting") + '</p><p class="pg-q" style="text-align:center">' + esc(draft("q") || "") + '</p><div class="rn-timer" id="rn-clock" role="timer" aria-live="off">' + (mm < 10 ? "0" : "") + mm + ":" + (ss < 10 ? "0" : "") + ss + '</div><p class="ui-muted" style="text-align:center">A soft tone sounds at the end. You can stop whenever you choose.</p><div class="rn-nav"><button data-act="chantPause">' + (R.paused ? "Resume" : "Pause") + '</button><button class="ui-primary" data-act="chantDone">Finish now</button></div>';
    }
    return '<p class="rn-step">Afterward</p><p class="pg-q">' + esc(draft("q") || "") + "</p>" + field("shift", b ? "What shifted while chanting?" : "What shifted while you sat?") + field("act", "One action it points to", { line: true }) + '<div class="rn-nav"><button data-act="runExit">Close without saving</button><button class="ui-primary" data-act="saveChant">Save</button></div>';
  }
  function runExperiment(p, R) {
    var E = p.deeper.experiment;
    return '<p class="rn-step">A small experiment</p><p class="ui-muted">' + md("Safe, small, soon, and written before you try it. The goal is information, not a perfect performance.") + "</p>" +
      field("assumption", "My assumption", { ph: pick(E.assumption) }) + field("do", "What I'll do", { ph: pick(E.do) }) + field("wrong", "What would prove me wrong", { ph: pick(E.wrong) }) +
      '<details class="ui-details"' + (draft("happened") ? " open" : "") + "><summary>Afterward: the log</summary>" + field("happened", "What actually happened (their exact words or what they did)") + field("tells", "What it tells me") + field("next", "Next test", { line: true }) + "</details>" +
      '<div class="rn-nav"><button data-act="runExit">Close</button><button class="ui-primary" data-act="saveExp">Save</button></div>';
  }

  /* chant timer + tone (no network) */
  var tick = null, wake = null;
  var actx = null;
  function unlockAudio() { try { var A = window.AudioContext || window.webkitAudioContext; if (A && !actx) actx = new A(); if (actx && actx.resume) actx.resume(); } catch (e) {} }
  function tone() { try { var a = actx; if (!a) return; var o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = 528; g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(0.25, a.currentTime + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 3); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 3.1); } catch (e) {} }
  function holdWake() { try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { wake = w; }, function () {}); } catch (e) {} }
  function dropWake() { try { if (wake) wake.release(); } catch (e) {} wake = null; }
  function startTick() {
    clearInterval(tick);
    tick = setInterval(function () {
      var R = ui.run; if (!R || R.step !== 1 || R.paused) return;
      var left = R.end - Date.now(), el = document.getElementById("rn-clock");
      if (left <= 0) { clearInterval(tick); tone(); dropWake(); R.step = 2; render(); return; }
      if (el) { var mm = Math.floor(left / 60000), ss = Math.floor(left % 60000 / 1000); el.textContent = (mm < 10 ? "0" : "") + mm + ":" + (ss < 10 ? "0" : "") + ss; }
    }, 500);
  }

  /* ---------- notebook ---------- */
  var KIND = { feel: "Map a feeling", life: "Life-state check", daily: "Daily reflection", dignity: "Dignity element", chant: "Chant with a question", experiment: "Experiment", note: "Note", role: "Who's on stage", process: "Be with it", grow: "See what's running you", pivot: "ACT · six pivots" };
  function kindLabel(k) { return k === "life" && mode() !== "b" ? "State check" : k === "chant" && mode() !== "b" ? "Sit with a question" : KIND[k]; }
  function summary(e) {
    var d = e.data || {};
    return (d.pStep ? (d.pValueEl ? d.pValueEl + " · " : "") + d.pStep : "") || (d.reframe ? d.reframe : "") || (d.way ? [d.word, d.like, d.where].filter(Boolean).join(" · ") || d.note || "" : "") || (d.card ? d.role + " · " + d.card + (d.note ? " · " + d.note : "") : "") || d.sentence || d.stem || d.shift || d.what || d.evidence || d.assumption || d.note || d.carried || d.q || "";
  }
  function vNotebook() {
    var s = ST(), h = dkBan("notebook", "Your notebook", "Kept in this browser") + '<div class="st-hero dk-after"><p class="ui-muted">Everything here stays in this browser on this device. Nothing is sent anywhere.</p></div>';
    h += '<section class="ui-card"><h2>Settings</h2><p class="ui-muted">These are your choices. PsyDev never changes them for you.</p><p><strong>Terms.</strong></p><div class="ui-seg" role="group" aria-label="Terminology"><button data-act="setTerm" data-v="b" aria-pressed="' + (s.settings.term === "b") + '">Buddhist</button><button data-act="setTerm" data-v="p" aria-pressed="' + (s.settings.term === "p") + '">Psychology</button></div>' +
      '<label for="nb-focus">Focus stage (optional)</label><select id="nb-focus" data-act-change="focus"><option value="">None</option>' + C.stages.map(function (g) { return '<option value="' + g.id + '"' + (s.settings.focus === g.id ? " selected" : "") + ">" + esc(g.name) + "</option>"; }).join("") + '</select><p class="ui-note">A stage to study more closely, if you like. It is not a label for you.</p></section>';
    var last = s.backup.lastExport;
    h += '<section class="ui-card"><h2>Backup</h2><p class="ui-muted">' + (last ? "Last saved copy: " + esc(new Date(last).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })) + "." : "No saved copy yet.") + " Browsers can clear their storage, so save a copy every so often and keep the file somewhere safe.</p>" + (App.sel.backupDue(s) ? '<p class="ui-banner" role="status">You have entries that aren\'t in a backup yet.</p>' : "") +
      '<div class="ui-row"><button class="ui-primary" data-act="export">Save a backup file</button><button data-act="showCopy">Copy as text</button><label class="ui-chip" style="margin:0;font-weight:400;cursor:pointer;min-height:44px" for="nb-import">Restore from a file</label><input id="nb-import" type="file" accept="application/json,.json" class="ui-sr" data-act-change="import"></div>';
    if (ui.showCopy) h += '<p class="ui-muted" style="margin-top:12px">If saving a file isn\'t possible here, copy this text and keep it somewhere safe. To restore, paste it below.</p><textarea class="nb-copy" readonly aria-label="Backup text">' + esc(App.exportText()) + '</textarea><div class="ui-row"><button data-act="copy">Copy backup text</button></div>';
    h += '<details class="ui-details"><summary>Restore by pasting backup text</summary><textarea class="nb-copy" id="nb-paste" aria-label="Paste backup text"></textarea><div class="ui-row"><button data-act="pasteImport">Check this backup</button></div></details>';
    if (ui.importPrep) { var P = ui.importPrep; h += P.ok ? '<div class="ui-banner" role="alert"><p>This backup has <strong>' + P.summary.entries + "</strong> entries (" + P.summary.added + " not here now). Restoring replaces everything here" + (P.summary.removed ? ", including " + P.summary.removed + " entries not in the file" : "") + '.</p><div class="ui-row"><button class="ui-primary" data-act="importOk">Replace with this backup</button><button data-act="importNo">Cancel</button></div></div>' : '<div class="ui-banner err" role="alert">' + esc(P.msg) + ' <button class="ui-link" data-act="importNo">Dismiss</button></div>'; }
    h += "</section>";
    var list = App.sel.entriesNewestFirst(s), kinds = ["all"].concat(App.KINDS.filter(function (k) { return list.some(function (e) { return e.kind === k; }); }));
    h += '<section class="pg-sec"><h2>Your entries</h2>';
    if (!list.length) h += '<div class="ui-card flat"><p>Nothing written yet. Your entries will gather here, newest first.</p><button data-act="nav" data-r="practice">Go to Practice</button></div>';
    else {
      h += '<div class="ui-row" role="group" aria-label="Filter">' + kinds.map(function (k) { return '<button class="ui-chip" data-act="filter" data-v="' + k + '" aria-pressed="' + (ui.filter === k) + '">' + (k === "all" ? "All" : kindLabel(k)) + "</button>"; }).join("") + "</div>";
      list.filter(function (e) { return ui.filter === "all" || e.kind === ui.filter; }).forEach(function (e) { h += '<button class="nb-entry" data-act="nav" data-r="entry/' + e.id + '"><span class="d">' + esc(niceDate(e)) + "</span><b>" + esc(kindLabel(e.kind)) + '</b><span class="x">' + esc(summary(e)) + "</span></button>"; });
    }
    h += "</section>";
    return shell("Notebook", h, { back: true });
  }
  function niceDate(e) { try { var p = e.date.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); } catch (x) { return e.date; } }
  var FIELDL = { balance: "Balance (three systems)", sys: null, gweather: "Weather and compassion", gw: null, what: "What it was about", signal: "What I found", look: null, root: "Underneath", rises: "What rose", firstWords: "It started as", needs: null, move: "My move", pSitu: "What was happening", pThought: "The thought", pWilling: "Willing to feel", pNotice: "What else was here", pStory: "The story it fed", pValueEl: "Direction", pValue: "In my words", pStep: "One small step", honorsMine: "Honors my dignity", honorsTheirs: "Honors theirs", way: "Way in", where: "Where in the body", like: "What it was like", after: "After three breaths", okPlace: "The OK place", now: "How it is now", tapAfter: "After tapping", word: "In one word", gifts: "Gifts active", shadows: "Shadows active", reframe: "Held as a belief", notice: "What I might notice", aims: "What it's for", brave: "A braver way", commitment: "Commitment", instead: "What I do instead", hidden: "Hidden commitment", assumption: "Big assumption", test: "A safe test", transition: "Between", role: "Role on stage", stageId: null, card: "Card for the week", practice: "The practice", cardNotice: "Notice", sentence: "My sentence", feelings: "Feelings", need: "Need", dignity: "Dignity at stake", world: "Life state", cluster: null, carried: "What I carried out", surprised: "What surprised me", body: "Body", what: "What brought it on", step: "One small action", element: "Element", stemText: "Sentence", stem: "My words", note: "Note", noticed: "Noticed", evidence: "What I noticed", toward: "Toward-move", own: "In my own words", q: "Question", minutes: "Minutes", shift: "What shifted", act: "Action", assumption: "Assumption", do: "What I'll do", wrong: "What would prove me wrong", happened: "What happened", tells: "What it tells me", next: "Next test", walk: null, el: null, stemIdx: null };
  function vEntry(id) {
    var e = ST().entries.filter(function (x) { return x.id === id; })[0]; if (!e) return vMissing();
    var h = dkBan("notebook", kindLabel(e.kind), niceDate(e), true) + "<div class=\"ui-card\">";
    Object.keys(e.data).forEach(function (k) { var v = e.data[k], L = FIELDL[k]; if (L === null || v === "" || v == null || (Array.isArray(v) && !v.length)) return; h += "<p><strong>" + esc(L || k) + ".</strong> " + esc(Array.isArray(v) ? v.join(", ") : v) + "</p>"; });
    h += "</div>";
    h += ui.confirmDel === id ? '<div class="ui-banner err" role="alert"><p>Delete this entry? This can\'t be undone unless it\'s in a backup.</p><div class="ui-row"><button class="ui-primary" data-act="delOk" data-id="' + id + '">Delete</button><button data-act="delNo">Keep it</button></div></div>' : '<div class="ui-row"><button data-act="del" data-id="' + id + '">Delete entry</button></div>';
    return shell(kindLabel(e.kind), h, { back: true });
  }

  /* ---------- onboarding ---------- */
  function vOnboarding(n) {
    var O = C.onboarding, s = O[n];
    var trees = '<div class="ob-trees" aria-hidden="true"><i style="background:var(--k-kurenai)"></i><i style="background:var(--k-yamabuki)"></i><i style="background:var(--k-ruri)"></i><i style="background:var(--k-fuji)"></i></div>';
    var h = '<div class="ob">' + (n === 0 ? VZ().hero("onboarding", 0) : dkBan("welcome", "", "", false)) + '<p class="ui-eyebrow">Welcome · ' + (n + 1) + " of " + O.length + "</p><h1>" + md(s.title) + '</h1><div style="margin-top:14px">' + blocks(s.body) + "</div>";
    if (n === O.length - 1) h += '<div class="ui-seg" role="group" aria-label="Terminology"><button data-act="setTerm" data-v="b" aria-pressed="' + (mode() === "b") + '">Buddhist (SGI-USA)</button><button data-act="setTerm" data-v="p" aria-pressed="' + (mode() === "p") + '">Psychology</button></div><p class="ui-note">' + md("Example: [[humanrev]] · [[poison]]") + "</p>";
    h += '<div class="ob dots" style="min-height:0;padding:0;flex-direction:row" aria-hidden="true">' + O.map(function (x, i) { return '<i class="' + (i === n ? "on" : "") + '"></i>'; }).join("") + "</div>";
    h += '<div class="ui-row"><button data-act="obSkip">Skip</button><button class="ui-primary" style="flex:1" data-act="' + (n === O.length - 1 ? "obDone" : "obNext") + '">' + (n === O.length - 1 ? "Begin" : "Next") + "</button></div></div>";
    return '<main id="view" tabindex="-1"><div class="ui-wrap">' + h + "</div></main>";
  }

  /* ---------- render ---------- */
  function render() {
    termSeq = 0; VZ().setPage("", ""); VZ().unmount();
    var r = ui.route, m, out;
    { var wg = (r.match(/^stage\/([a-z-]+)/) || [])[1] || (r === "early" ? "early" : /^(world\/|worlds$|refworlds$)/.test(r) ? "world" : ""); if (wg) document.documentElement.setAttribute("data-wg", wg); else document.documentElement.removeAttribute("data-wg"); }
    if ((m = r.match(/^onboarding\/(\d+)/))) out = vOnboarding(+m[1]);
    else if (r === "study") out = vStudy();
    else if ((m = r.match(/^intro\/(\d+)/))) out = vIntro(+m[1]);
    else if (r === "worlds") out = vWorldsIntro();
    else if ((m = r.match(/^world\/([a-z-]+)\/(glance|understand|deeper)$/))) out = vWorld(m[1], m[2]);
    else if ((m = r.match(/^stage\/([a-z-]+)\/(glance|understand|deeper)$/))) out = vStage(m[1], m[2]);
    else if (r === "early") out = vStage("early", "glance");
    else if (r === "bridge") out = vReading(pick(C.bridge.title), C.bridge.body, "", "bridge");
    else if (r === "dignity") out = vDignity();
    else if (r === "maps") out = vMaps();
    else if (r === "refworlds") out = vRefWorlds();
    else if (r === "practice") out = vPractice();
    else if (r === "proc") out = vProc();
    else if (r === "grow") out = vGrowHome();
    else if ((m = r.match(/^p\/([a-z-]+)(\/deeper)?$/))) out = vP(m[1], !!m[2]);
    else if ((m = r.match(/^run\/([a-z-]+)$/))) out = vRun(m[1]);
    else if (r === "safety") out = vSafety();
    else if (r === "about") out = vReading(C.about.title, C.about.body, '<p class="ui-note">The paintings of the Ten Worlds, the stages and the dignity elements were made with Google Gemini from prompts written for this app; the Unitive tree and every moving layer are drawn in code. The images are interpretations, not teachings.</p>');
    else if (r === "notebook") out = vNotebook();
    else if ((m = r.match(/^entry\/(.+)$/))) out = vEntry(m[1]);
    else out = vMissing();
    if (contentProblems.length) out = '<div class="ui-wrap"><div class="ui-banner ui-err" role="alert"><strong>Some content didn\'t load correctly.</strong> These parts are missing or incomplete: ' + contentProblems.map(esc).join("; ") + '. Your notebook is not affected.</div></div>' + out;
    $("#app").innerHTML = out;
    VZ().mount($("#app"));
  }

  /* ---------- saving ---------- */
  function save(kind, data, then) {
    if (!App.isLoaded()) { ui.msg = ""; alertMsg("This browser isn't saving right now, so this entry can't be kept. Copy your words somewhere safe."); return; }
    var sd = (kind === "feel" || kind === "process" || kind === "pivot") ? sysData() : null; if (sd) { data = Object.assign({}, data, sd); }
    var gd = GROWK[kind] ? gwData() : null; if (gd) { data = Object.assign({}, data, gd); }
    App.dispatch("entries/add", App.makeEntry(kind, data));
    ui.run = null; ui.gkeep = null; ui.gwCarry = null; clearInterval(tick); dropWake();
    flash("Saved to your notebook"); go(then || "practice");
  }
  function alertMsg(t) { var a = document.createElement("div"); a.className = "ui-banner err"; a.setAttribute("role", "alert"); a.textContent = t; var v = $("#view .ui-wrap"); if (v) v.insertBefore(a, v.firstChild); }
  function flash(t) { var f = document.createElement("div"); f.setAttribute("role", "status"); f.className = "ui-banner"; f.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9;box-shadow:0 8px 24px rgba(0,0,0,.18)"; f.textContent = t; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 2200); }
  /* part 31: changing an earlier answer clears what depended on it */
  function mfClear(k, v) {
    if (String(draft(k)) === String(v)) return;
    var D = { cluster: ["feelings", "n1", "n2", "look", "rootCluster", "root", "brace", "needs", "need", "rises", "move", "moveKind"], n1: ["needs", "need", "rises", "move", "moveKind"], n2: ["needs", "need", "rises", "move", "moveKind"], dgPick: ["door", "feelings", "cluster", "n1", "n2", "look"], door: ["feelings", "cluster", "n1", "n2", "look"] }[k];
    if (!D) return;
    D.forEach(function (x) { draft(x, /^(feelings|root|needs)$/.test(x) ? [] : ""); });
    if (k !== "dgPick" && k !== "door") draft("dignity", draft("dgPre") ? [draft("dgPre")] : []);
  }
  /* part 31: what the map hands to the walk */
  function mfWalkCard(k) {
    if (!draft("fromMap") || draft("cluster") === "" || !(draft("feelings") || []).length || !draft("look")) return "";
    var M = C.feel.mf, W = M.walk, sig = mfSig(), sg = M.sig[sig] || {};
    function card(head, body, done) { return '<div class="ui-card flat wk-from mf-wcard' + (done ? " done" : "") + '"><small>' + (done ? '<span aria-hidden="true">✓ </span>' : "") + esc(head) + "</small>" + body + "</div>"; }
    if (k === 1) return card(W.done + " · " + (sg.tag || ""), "<p>" + esc((draft("feelings") || []).join(", ")) + ((draft("root") || []).length ? " · under it: " + esc(draft("root").join(", ")) : "") + "</p>", 1);
    if (k === 4 && (draft("needs") || []).length) return card(W.done, "<p>" + esc("Need: " + draft("needs").join(", ") + ((draft("dignity") || []).length ? " · Dignity: " + draft("dignity").join(", ") : "")) + "</p>", 1);
    if (k === 5 && (sig === "verdict" || sig === "fsBoth")) return card(W.verdictH, "<p>" + esc(mfFill(M.reading[sig])) + (draft("what") ? " · " + esc(draft("what")) : "") + "</p>");
    if (k === 6 && draft("move")) return card(W.moveH, "<p>" + esc(draft("move")) + "</p>");
    return "";
  }
  function feelData(walk) { var c = C.feel.clusters[+draft("cluster")] || null; return { kind: walk ? "walk" : "map", cluster: c ? c.n : "", feelings: draft("feelings") || [], need: draft("need") || "", dignity: draft("dignity") || [], sentence: draft("sentence") || "", world: draft("world") || "", carried: draft("carried") || "", surprised: draft("surprised") || "", body: draft("body") || "", honorsMine: draft("honorsMine") || "", honorsTheirs: draft("honorsTheirs") || "", signal: draft("cluster") !== "" ? (C.feel.mf.sig[mfSig()] || {}).tag || "" : "", look: draft("look") || "", root: draft("root") || [], rises: draft("rises") ? ((C.feel.mf.rises.opts.filter(function (o) { return o[0] === draft("rises"); })[0] || [])[1] || "") : "", firstWords: draft("firstWords") || [], needs: draft("needs") || [], what: draft("what") || "", move: draft("move") || "" }; }

  /* ---------- events ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-act]"); if (!t) return;
    var a = t.getAttribute("data-act"), v = t.getAttribute("data-v"), R = ui.run;
    switch (a) {
      case "nav": if (/^run\//.test(ui.route) && !/^run\//.test(t.getAttribute("data-r")) && t.getAttribute("data-r") !== "safety") { ui.run = null; clearInterval(tick); dropWake(); } go(t.getAttribute("data-r")); break;
      case "back": if (/^run\//.test(ui.route)) { ui.run = null; clearInterval(tick); dropWake(); } back(); break;
      case "toggleTerm": App.dispatch("settings/setTerm", mode() === "b" ? "p" : "b"); render(); break;
      case "setTerm": App.dispatch("settings/setTerm", v); render(); break;
      case "setFocus": App.dispatch("settings/setFocus", v || null); render(); break;
      case "term": {
        var k = t.getAttribute("data-k"), T = C.terms[k], pop = document.getElementById(t.getAttribute("aria-controls")), open = t.getAttribute("aria-expanded") === "true";
        if (!pop || !T) break; t.setAttribute("aria-expanded", String(!open));
        if (open) { pop.hidden = true; pop.className = ""; pop.innerHTML = ""; }
        else { pop.hidden = false; pop.className = "ui-pop"; pop.innerHTML = (T.kanji ? '<span class="k" lang="ja">' + esc(T.kanji) + "</span>" : "") + (T.romaji ? "<em>" + esc(T.romaji) + "</em>" : "") + (T.note ? "<br>" + esc(T.note) : "") + (T.p && T.p !== T.b ? '<br><span class="ui-muted">In psychology terms: ' + esc(T.p) + "</span>" : ""); }
        break;
      }
      case "wiDepth": ui.wiDepth = v; render(); break;
      case "inNow": ui.prun = {}; ui.gkeep = null; ui.run = { id: "life", step: 0, d: { world: v } }; go("run/life"); break;
      case "ensoOpen": ui.enso = (ui.route.match(/^world\/([^/]+)/) || [])[1] || null; render(); { var cb = document.querySelector(".wd-sheet .ui-primary"); if (cb) cb.focus(); } break;
      case "ensoClose": ui.enso = null; render(); { var sb = document.querySelector(".wd-seal"); if (sb) sb.focus({ preventScroll: true }); } break;
      case "chantWith": ui.run = { id: "chant", step: 0, d: { q: t.getAttribute("data-q") } }; go("run/chant"); break;
      case "startRun": ui.sysCarry = null; ui.run = null; ui.mfView = "map"; ui.bwView = "map"; ui.mfTurn = false; ui.gkeep = null; ui.prun = {}; ui.peek = null; ui.pvSheet = null; go("run/" + t.getAttribute("data-id")); break;
      case "pTab": { if (v === "act" && R && R.id === "walk") break; if (v === "act" && ui.prun && ui.prun.walk && (!R || R.id !== "act")) v = "walk"; if (R && R.id !== "process") { ui.prun = ui.prun || {}; ui.prun[R.id] = R; } clearInterval(tick); dropWake(); ui.pvSheet = null; var nx = (ui.prun || {})[v]; ui.run = nx || { id: v, step: 0, d: v === "walk" || v === "act" ? carryIn(v) : {} }; go("run/" + v, false); break; }
      case "wkBegin": { ui.prun = ui.prun || {}; if (R && R.id === "act") ui.prun.act = R; var wr = ui.prun.walk; ui.run = wr || { id: "walk", step: 0, d: carryIn("walk") }; ui.pvSheet = null; go("run/walk", false); break; }
      case "wkHome": { ui.prun = ui.prun || {}; if (R) ui.prun.walk = R; clearInterval(tick); dropWake(); ui.pvSheet = null; ui.run = (ui.prun.act && ui.prun.act.step === 0) ? ui.prun.act : { id: "act", step: 0, d: carryIn("act") }; go("run/act", false); { var wp = document.querySelector(".wk-path"); if (wp) wp.scrollIntoView({ block: "start" }); } break; }
      case "wkTool": { var hx = document.querySelector(".hx"), gq = document.querySelector('.hx .hx-pair[data-id="' + v + '"]'); if (gq) gq.dispatchEvent(new MouseEvent("click", { bubbles: true })); else { ui.actSel = v; actFill(); } if (hx) { var rmq = false; try { rmq = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (x) {} hx.scrollIntoView({ behavior: rmq ? "auto" : "smooth", block: "start" }); } break; }
      case "mfView": ui.mfView = v; render(); window.scrollTo(0, 0); break;
      case "mfExplore": ui.mfView = "turns"; ui.mfSel = v; ui.mfEx = "held"; render(); { var mv = document.querySelector(".mf-vw"); if (mv) mv.scrollIntoView({ block: "start" }); } break;
      case "sysOpen": { var T0 = C.sys.tabs[v]; if (!T0) break; var s0 = ui.sys; ui.sysCarry = (s0 && s0.touched && !t.getAttribute("data-plain")) ? { title: s0.title, side: s0.side, rec: s0.rec, way: s0.way } : (s0 && s0.touched ? ui.sysCarry : null); ui.prun = ui.prun || {}; var R0 = ui.run, rid = T0.route; if (R0 && R0.id !== "process") ui.prun[R0.id] = R0; var nx = R0 && R0.id === rid ? R0 : ui.prun[rid]; if (rid === "act" && ui.prun.walk) { rid = "walk"; nx = ui.prun.walk; } ui.pvSheet = null; ui.run = nx || { id: rid, step: 0, d: rid === "walk" || rid === "act" ? carryIn(rid) : {} }; if (rid === "process") ui.bwView = "map"; if (rid === "feel") ui.mfView = "map"; go("run/" + rid); break; }
      case "sysHome": ui.gStorm = null; ui.gwCarry = null; ui.run = null; ui.mfView = "map"; ui.bwView = "map"; ui.mfTurn = false; ui.gkeep = null; ui.prun = {}; ui.peek = null; ui.pvSheet = null; ui.sysCarry = null; go("proc"); break;
      case "sysBack": { var Rb = ui.run; ui.prun = ui.prun || {}; if (Rb && Rb.id !== "process") ui.prun[Rb.id] = Rb; ui.run = null; clearInterval(tick); dropWake(); ui.pvSheet = null; go("proc"); break; }
      case "sysX": ui.sysCarry = null; { var sb = document.querySelector(".sys-carry"); if (sb) sb.remove(); } break;
      case "sysCmp": ui.sysCmp = v; go("proc"); break;
      case "mfSel": tpSel("mf", v); break;
      case "mfEx": ui.mfEx = v; tpFill("mf"); break;
      case "bwSel": tpSel("bw", v); break;
      case "bwEx": ui.bwEx = v; tpFill("bw"); break;
      case "bwView": ui.bwView = v; render(); window.scrollTo(0, 0); break;
      case "bwExplore": ui.bwView = "turns"; ui.bwSel = v; ui.bwEx = "held"; render(); { var bv = document.querySelector(".mf-vw"); if (bv) bv.scrollIntoView({ block: "start" }); } break;
      case "bwTry": { ui.bwView = "map"; if (v === "arrive") { var ab = document.createElement("button"); ab.setAttribute("data-act", "pTab"); ab.setAttribute("data-v", "arrive"); ab.hidden = true; document.body.appendChild(ab); ab.click(); ab.remove(); } else { var R1 = ui.run; if (R1) { R1.d.way = v; R1.step = 1; } render(); window.scrollTo(0, 0); } } break;
      case "mfFlip": ui.mfTurn = !ui.mfTurn; { var fl = document.querySelector(".mf-flip"), bt = document.querySelector('[data-act="mfFlip"]'); if (fl && bt) { fl.classList.toggle("turned", ui.mfTurn); bt.textContent = ui.mfTurn ? "Turn it back" : "Turn the card"; bt.setAttribute("aria-pressed", String(ui.mfTurn)); fl.querySelector(".mf-held-f").setAttribute("aria-hidden", String(ui.mfTurn)); fl.querySelector(".mf-open-f").setAttribute("aria-hidden", String(!ui.mfTurn)); } else render(); } break;
      case "walkIt": if (R) { ui.prun = ui.prun || {}; ui.prun.feel = R; ui.run = { id: "walk", step: 0, d: JSON.parse(JSON.stringify(R.d)) }; ui.run.d.fromMap = 1; ui.run.d.mfAct = (function () { var a; try { var keep = ui.run; ui.run = R; a = mfPivotAct(); ui.run = keep; } catch (x) { a = []; } return a; })(); go("run/walk", false); } break;
      case "pvOpen": ui.pvLast = t; ui.pvSheet = v; render(); { var sh = document.querySelector(".pv-sheet .ui-primary"); if (sh) sh.focus(); } break;
      case "pvClose": { var was = ui.pvSheet; ui.pvSheet = null; render(); var bk = document.querySelector('[data-act="pvOpen"][data-v="' + was + '"]'); if (bk) bk.focus({ preventScroll: true }); break; }
      case "pvFrame": render(); break;
      case "mfFrom": if (R) { var de = C.dignity[+v]; R.d.dignity = de ? [de.name] : []; R.d.dgPre = de ? de.name : ""; R.d.start = "feel"; R.d.cluster = ""; R.d.feelings = []; R.d.door = ""; R.step = 0; render(); window.scrollTo(0, 0); } break;
      case "growHome": { if (t.getAttribute("data-keep")) { if (R && R.id === "grow") ui.gkeep = R; } else { ui.gkeep = null; ui.prun = {}; ui.peek = null; } ui.run = null; clearInterval(tick); dropWake(); ui.pvSheet = null; ui.sysCarry = null; go("grow"); break; }
      case "gTab": { if (R && R.id === "grow") ui.gkeep = R; clearInterval(tick); dropWake(); ui.run = null; ui.gView = ui.gView || {}; if (v === "frame" && ui.gView.frame === "prac") { ui.run = ui.gkeep || null; go("run/grow", false); } else go("run/g-" + v, false); break; }
      case "gView": { var tb = t.getAttribute("data-t"); ui.gView = ui.gView || {}; ui.gView[tb] = v; if (tb === "frame") { if (v === "prac") { ui.run = ui.gkeep || null; go("run/grow", false); } else { if (R && R.id === "grow") ui.gkeep = R; ui.run = null; go("run/g-frame", false); } } else render(); window.scrollTo(0, 0); break; }
      case "gSel": gSelect(t.getAttribute("data-t"), v); break;
      case "gEx": { var te = t.getAttribute("data-t"); ui.gEx = ui.gEx || {}; ui.gEx[te] = v; gFill(te); break; }
      case "gOpen": { ui.gView = ui.gView || {}; ui.gSel = ui.gSel || {}; ui.gEx = ui.gEx || {}; ui.gView[v] = "turns"; var p0 = t.getAttribute("data-p"); if (p0 && !t.getAttribute("data-plain")) ui.gSel[v] = p0; ui.gEx[v] = "held"; if (R && R.id === "grow") ui.gkeep = R; ui.run = null; go("run/g-" + v); break; }
      case "gStorm": { ui.gStorm = (ui.gw && ui.gw.wname) || ""; ui.prun = {}; ui.peek = null; ui.pvSheet = null; ui.sysCarry = null; ui.bwView = "map"; ui.run = { id: "process", step: 0, d: {} }; go("run/process"); break; }
      case "gStormX": ui.gStorm = null; { var gb = document.querySelector(".gw-carry"); if (gb) gb.remove(); } break;
      case "gLens": ui.gLens = v; render(); break;
      case "gReset": ui.gLens = null; ui.gw = null; ui.gwCarry = null; try { document.dispatchEvent(new CustomEvent("psydev:gwreset")); } catch (x) {} render(); break;
      case "gRun": { var stp = +v, Rg = ui.gkeep || (R && R.id === "grow" ? R : null) || { id: "grow", step: 0, d: {} }; if (!Rg.d.role && gLens()) Rg.d.role = gLens(); if (!Rg.d.role) stp = 0; Rg.step = stp; ui.gView = ui.gView || {}; ui.gView.frame = "prac"; ui.run = Rg; go("run/grow", false); window.scrollTo(0, 0); break; }
      case "gStageGo": { var pr = String(v).split(":"), tb3 = pr[1] === "frame" ? "frame" : "ripen"; ui.gLens = pr[0]; ui.gView = ui.gView || {}; ui.gSel = ui.gSel || {}; ui.gEx = ui.gEx || {}; ui.gView[tb3] = "turns"; ui.gSel[tb3] = tb3 === "ripen" ? "gift" : "lens"; ui.gEx[tb3] = "held"; ui.prun = {}; ui.peek = null; ui.run = null; go("run/g-" + tb3); break; }
      case "gExplore": { if (R && R.id === "grow") ui.gkeep = R; ui.gView = ui.gView || {}; ui.gSel = ui.gSel || {}; ui.gEx = ui.gEx || {}; ui.gView.frame = "turns"; ui.gSel.frame = v || "lens"; ui.gEx.frame = "held"; ui.run = null; go("run/g-frame"); break; }
      case "growRole": ui.prun = {}; ui.gkeep = null; ui.run = { id: "grow", step: 0, d: { role: v } }; go("run/grow"); break;
      case "introGo": { ui.introN = +v; ui.introOpen = true; var card = t.closest(".in-card"); if (card) { card.querySelectorAll(".in-pane").forEach(function (p, i) { p.hidden = i !== ui.introN; }); card.querySelectorAll(".in-step").forEach(function (b, i) { b.setAttribute("aria-selected", String(i === ui.introN)); }); var st = card.querySelector('.in-step[data-v="' + ui.introN + '"]'); if (t.classList.contains("in-step")) st.focus(); else { var rm = false; try { rm = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (x) {} card.querySelector(".in-nav").scrollIntoView({ behavior: rm ? "auto" : "smooth", block: "nearest" }); } } break; }
      case "introDone": { ui.introOpen = false; ui.introN = 0; var cd = t.closest(".in-card"); if (cd) cd.open = false; break; }
      case "plSel": ui.actPl = ui.actPl === v && !ui.actSel ? null : v; ui.actSel = null; actFill(); break;
      case "actSel": { var gp = document.querySelector('.hx .hx-pair[data-id="' + v + '"]'); if (gp) gp.dispatchEvent(new MouseEvent("click", { bubbles: true })); else { ui.actSel = v; actFill(); } break; }
      case "gTab": { if (R && R.id === "grow") ui.gkeep = R; clearInterval(tick); dropWake(); ui.run = v === "grow" ? (ui.gkeep || null) : null; go("run/" + v, false); break; }
      case "mapIt": { var me = C.dignity[+v]; ui.prun = {}; ui.peek = null; ui.pvSheet = null; ui.mfAll = false; ui.run = { id: "feel", step: 0, d: { dignity: me ? [me.name] : [], dgPre: me ? me.name : "", start: "feel" } }; go("run/feel"); break; }
      case "dgPeek": if (R) { ui.peek = R; ui.dgSel = +v; go("dignity"); } break;
      case "savePivot": save("pivot", { pSitu: draft("pSitu"), pThought: draft("pThought"), pWilling: draft("pWilling"), pNotice: draft("pNotice"), pStory: draft("pStory"), pValueEl: draft("pValueEl"), pValue: draft("pValue"), pStep: draft("pStep") }); ui.prun = {}; break;
      case "mfNext": if (R) {
        var sq = mfSeq(), sc = sq[R.step], miss = "";
        if (sc !== "name") mfDerive();
        if (sc === "name" && (draft("cluster") === "" || !(draft("feelings") || []).length)) miss = draft("cluster") === "" ? "Choose a family to continue." : "Choose at least one word.";
        if (sc === "under") { var qs = (C.feel.mf.notice[mfKind()] || []); if (qs.some(function (q) { return !draft(q.id); })) miss = "Answer each question; Not sure is fine."; else if (mfAche() && !(draft("root") || []).length) miss = "Choose at least one word for what would still ache."; }
        if (sc === "need" && !(draft("needs") || []).length) miss = "Choose a need.";
        if (miss) { alertMsg(miss); window.scrollTo(0, 0); break; }
        ui.mfAll = false; R.step = Math.min(R.step + 1, sq.length - 1); render(); window.scrollTo(0, 0); } break;
      case "mfNeed": if (R) { var nl = (draft("needs") || []).slice(), ni = nl.indexOf(v), mx = mfBoth() ? 2 : 1; if (ni > -1) nl.splice(ni, 1); else { nl.push(v); while (nl.length > mx) nl.shift(); } draft("needs", nl); draft("need", nl.join(" and ")); draft("dignity", mfDgFor(nl)); render(); } break;
      case "mfWord": if (R) { var wf = mfFamOf(v); if (wf < 0) break; if (String(draft("cluster")) !== String(wf)) { mfClear("cluster", String(wf)); draft("cluster", String(wf)); draft("feelings", [v]); } else { var wl = (draft("feelings") || []).slice(), wi = wl.indexOf(v); if (wi > -1) wl.splice(wi, 1); else wl.push(v); draft("feelings", wl); } render(); } break;
      case "mfDoorGo": if (R) { if (!(draft("feelings") || []).length) { alertMsg("Choose a word to continue."); break; } var dd = C.dignity[+v]; draft("dgPre", dd ? dd.name : ""); draft("dignity", dd ? [dd.name] : []); draft("start", "feel"); R.step = 1; render(); window.scrollTo(0, 0); } break;
      case "mfTurn": if (R) { draft("firstWords", (draft("feelings") || []).slice()); mfClear("cluster", "__"); draft("cluster", ""); draft("start", "feel"); R.step = 0; render(); window.scrollTo(0, 0); } break;
      case "mfUnturn": if (R) { var si = -1; C.feel.clusters.forEach(function (x, k) { if (x.n === "Surprise") si = k; }); mfClear("cluster", String(si)); draft("cluster", String(si)); draft("feelings", (draft("firstWords") || []).slice()); draft("firstWords", []); R.step = 1; render(); window.scrollTo(0, 0); } break;
      case "mfAll": ui.mfAll = true; render(); break;
      case "mfWorld": if (R) { var wo = C.worlds.filter(function (x) { return x.id === v; })[0]; if (draft("worldId") === v || !wo) { draft("worldId", ""); draft("world", ""); } else { draft("worldId", v); draft("world", pick(wo.name)); } render(); } break;
      case "mfPeek": if (R) { ui.peek = R; go(t.getAttribute("data-r")); } break;
      case "runNext": if (R) {
        var need = R.step === 0 && ({ feel: "cluster", life: "world", dignity: "el", grow: "role" })[R.id];
        if (need && (R.d[need] == null || R.d[need] === "")) { alertMsg("Choose one to continue."); window.scrollTo(0, 0); break; }
        R.step++; render(); window.scrollTo(0, 0); } break;
      case "runBack": if (R) { R.step = Math.max(0, R.step - 1); render(); window.scrollTo(0, 0); } break;
      case "runGo": if (R) { R.step = +v; render(); window.scrollTo(0, 0); } break;
      case "runExit": ui.run = null; ui.prun = {}; ui.pvSheet = null; clearInterval(tick); dropWake(); back(); break;
      case "pickDraft": { var pk = t.getAttribute("data-k"); if (R && R.id === "feel") mfClear(pk, v); draft(pk, v); render(); break; }
      case "dgSel": { var nv = +v, was = ui.dgSel; ui.dgSel = was === nv ? null : nv; render(); if (ui.dgSel != null) { var tg = document.getElementById("h-dr"); if (tg) { try { tg.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); } catch (x) {} } var mb = document.querySelector('.dr-m[data-v="' + nv + '"]'); if (mb) mb.focus({ preventScroll: true }); } break; }
      case "procWay": { var R0 = ui.run; if (R0) { R0.d.way = v || ""; R0.step = v ? 1 : 0; } render(); window.scrollTo(0, 0); break; }
      case "procPace": ui.paceOff = !ui.paceOff; render(); break;
      case "saveProcess": save("process", { way: PWAY[draft("way")] || "", where: draft("where"), like: draft("like") || [], after: draft("after"), okPlace: draft("okPlace"), now: draft("now"), tapAfter: draft("tapAfter"), word: draft("word2") || draft("word"), note: draft("note") }); break;
      case "saveGrow": { var trn = gTransition(), gg = gStage(draft("role")), picks2 = draft("gs") || [];
        function lab(v) { var q = v.split("|"), t = gTable(q[0]); if (!t) return ""; var r = t.rows[+q[2]]; return pick(gStage(q[0]).name) + ": " + String(q[1] === "g" ? r[1] : r[2]).replace(/[*_]/g, ""); }
        var sxs = String(draft("sent") || "").trim().replace(/[.!]+$/, "");
        save("grow", { role: gg ? pick(gg.name) : "", stageId: draft("role"), gifts: picks2.filter(function (x) { return x.split("|")[1] === "g"; }).map(lab), shadows: picks2.filter(function (x) { return x.split("|")[1] === "s"; }).map(lab), sentence: sxs, reframe: sxs ? "I’m holding a belief that " + sxs.charAt(0).toLowerCase() + sxs.slice(1) + "." : "", notice: draft("notice"), aims: draft("aims") || [], brave: draft("brave"), commitment: draft("commitment"), instead: draft("instead"), hidden: draft("hidden"), assumption: draft("assumption"), test: draft("test"), transition: trn ? pick(gStage(trn[0]).name) + " and " + pick(gStage(trn[1]).name) : "" }); break; }
      case "dgWeek": ui.run = { id: "dignity", step: 1, d: { el: String(+v) } }; go("run/dignity"); break;
      case "saveRole": { var rsid = t.getAttribute("data-s"), rn = +t.getAttribute("data-n"), rtc = ((C.tryCards || {})[rsid] || {})[String(rn)] || {}, rg = rsid === "early" ? C.earlyStage : C.stages.filter(function (x) { return x.id === rsid; })[0], rrow = rg ? ([].concat((rg.deeper || {}).dignity || []).filter(function (b) { return b.t === "table"; })[0] || { rows: [] }).rows[rn - 1] : null, nt = document.getElementById("os-note");
        if (!rg) break; save("role", { role: pick(rg.name), stageId: rsid, element: rrow ? String(rrow[0]).replace(/[*_]/g, "") : "", card: rtc.name || "", practice: rrow ? String(rrow[3]).replace(/[*_]/g, "") : "", cardNotice: rtc.notice || "", note: nt ? nt.value : "" }); break; }
      case "pickQ": draft("q", v); render(); break;
      case "toggleList": { var kk = t.getAttribute("data-k"), L = (draft(kk) || []).slice(), vv = /^\d+$/.test(v) && kk === "noticed" ? +v : v, ix = L.indexOf(vv); if (ix > -1) L.splice(ix, 1); else L.push(vv); draft(kk, L); render(); break; }
      case "cycle": { var ck = t.getAttribute("data-k"), cn = +t.getAttribute("data-n"); R.d[ck] = ((+R.d[ck] || 0) + 1) % cn; render(); break; }
      case "chantStart": unlockAudio(); R.min = +(draft("min") || 10); R.end = Date.now() + R.min * 60000; R.step = 1; R.paused = false; holdWake(); render(); startTick(); break;
      case "chantPause": if (R.paused) { R.end = Date.now() + R.rest; R.paused = false; holdWake(); } else { R.rest = R.end - Date.now(); R.paused = true; dropWake(); } render(); break;
      case "chantDone": clearInterval(tick); dropWake(); R.step = 2; render(); break;
      case "saveFeel": save("feel", feelData(v === "1" || t.getAttribute("data-walk") === "1")); ui.prun = {}; break;
      case "saveLife": { var w = C.worlds.filter(function (x) { return x.id === draft("world"); })[0]; save("life", { world: w ? pick(w.name) : "", what: draft("what"), body: draft("body"), step: draft("step") }); break; }
      case "saveDaily": { var el = C.dignity[+R.d.el], st = C.stems[+R.d.stem]; save("daily", { element: el.name, stemText: st, stem: draft("stem"), note: draft("note") }); break; }
      case "saveDignity": { var e2 = C.dignity[+draft("el")] || C.dignity[0], P2 = (C.dignityPractice || {})[e2.id] || { notice: [], toward: [] }; save("dignity", { element: e2.name, noticed: (draft("noticed") || []).map(function (i) { return P2.notice[i]; }), evidence: draft("evidence"), toward: draft("toward") === "card" ? weekCardText(e2) : draft("toward") !== "" ? P2.toward[+draft("toward")] : "", own: draft("own") }); break; }
      case "saveChant": save("chant", { q: draft("q"), minutes: R.min || "", shift: draft("shift"), act: draft("act") }); break;
      case "saveExp": { var pp = findP(R.id); save("experiment", { practice: pick(pp.title), assumption: draft("assumption"), do: draft("do"), wrong: draft("wrong"), happened: draft("happened"), tells: draft("tells"), next: draft("next") }); break; }
      case "filter": ui.filter = v; render(); break;
      case "export": doExport(); break;
      case "showCopy": ui.showCopy = true; render(); break;
      case "copy": doCopy(); break;
      case "pasteImport": { var tx = (document.getElementById("nb-paste") || {}).value || ""; ui.importPrep = tx.trim() ? App.prepareImport(tx) : { ok: false, msg: "Paste the backup text first." }; render(); break; }
      case "importOk": if (ui.importPrep && ui.importPrep.ok) { App.dispatch("state/replace", ui.importPrep.state); ui.importPrep = null; flash("Backup restored"); render(); } break;
      case "importNo": ui.importPrep = null; render(); break;
      case "del": ui.confirmDel = t.getAttribute("data-id"); render(); break;
      case "delNo": ui.confirmDel = null; render(); break;
      case "delOk": App.dispatch("entries/remove", t.getAttribute("data-id")); ui.confirmDel = null; flash("Entry deleted"); go("notebook", false); break;
      case "dlRaw": download("psydev-stored-" + App.sel.todayKey() + ".txt", App.rawStored() || "", "text/plain"); break;
      case "obNext": go("onboarding/" + (+ui.route.split("/")[1] + 1), false); break;
      case "obSkip": case "obDone": App.dispatch("settings/onboarded"); ui.hist = []; go("study", false); break;
    }
  });
  document.addEventListener("input", function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute("data-draft"); if (k && ui.run) ui.run.d[k] = ev.target.value; });
  document.addEventListener("change", function (ev) {
    var a = ev.target.getAttribute && ev.target.getAttribute("data-act-change");
    if (a === "focus") { App.dispatch("settings/setFocus", ev.target.value || null); render(); }
    if (a === "import") { var f = ev.target.files && ev.target.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { ui.importPrep = App.prepareImport(String(rd.result)); render(); }; rd.onerror = function () { ui.importPrep = { ok: false, msg: "That file couldn't be read." }; render(); }; rd.readAsText(f); }
  });
  function download(name, text, type) {
    try { var b = new Blob([text], { type: type || "application/json" }), u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 500); return true; } catch (e) { return false; }
  }
  var dlcap = null;
  try { if (window.claude && claude.use) claude.use("downloads").then(function (d) { dlcap = d; }, function () {}); } catch (e) {}
  function markExported() { App.dispatch("backup/exported", new Date().toISOString()); }
  function doExport() {
    var name = App.exportName(), text = App.exportText();
    if (dlcap && dlcap.save) {
      Promise.resolve().then(function () { return dlcap.save({ filename: name, data: text }); }).then(function () { markExported(); flash("Backup file saved"); render(); }, function () { ui.showCopy = true; render(); });
      return;
    }
    if (!window.claude && download(name, text, "application/json")) { markExported(); flash("Backup file saved"); render(); return; }
    ui.showCopy = true; render();
  }
  function doCopy() {
    var text = App.exportText();
    try { navigator.clipboard.writeText(text).then(function () { markExported(); flash("Backup copied. Paste it somewhere safe, like a note or an email to yourself."); render(); }, function () { flash("Couldn't copy automatically. Select the text below and copy it."); }); }
    catch (e) { flash("Couldn't copy automatically. Select the text below and copy it."); }
  }

  /* ---------- boot ---------- */
  function boot() {
    var el = document.getElementById("content"), problems = [];
    try { C = JSON.parse(el.textContent); } catch (e) { $("#app").innerHTML = '<main class="ui-wrap"><h1>PsyDev couldn\'t load its content.</h1><p>The page may be damaged. Your notebook is untouched.</p></main>'; return; }
    ["terms", "intro", "worldsIntro", "worlds", "stages", "early", "bridge", "dignity", "maps", "practices", "safety", "stems", "onboarding", "feel", "about", "feelNote"].forEach(function (k) { if (!C[k]) problems.push(k + " missing"); });
    (C.worlds || []).forEach(function (w, i) { if (!w.glance || !w.understand || !w.chant || !w.deeper) problems.push("worlds[" + i + "] incomplete"); });
    (C.stages || []).forEach(function (s, i) { if (!s.glance || !s.understand || !s.chant || !s.deeper) problems.push("stages[" + i + "] incomplete"); });
    (C.practices || []).forEach(function (p, i) { if (!p.short || !p.deeper) problems.push("practices[" + i + "] incomplete"); });
    contentProblems = problems;
    if (problems.length && window.console) console.warn("PsyDev content check: " + problems.join("; "));
    VZ().init({ C: C, pick: pick, md: md, go: go, draft: draft, ui: function () { return ui; }, lens: function () { return gLens(); } });
    App.load();
    var s = App.getState();
    if (App.isLoaded() && !s.settings.onboarded) ui.route = "onboarding/0";
    else if (s.settings.last && s.settings.last.route && !/^(run|onboarding)/.test(s.settings.last.route)) ui.route = s.settings.last.route;
    render();
  }
  App.ui = { render: render, go: go };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

