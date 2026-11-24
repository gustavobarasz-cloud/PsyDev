/* PsyDev state logic (03). Pure functions, no DOM. One global: App. */
var App = (function () {
  "use strict";
  var SCHEMA = 1;
  var KEY = "psydev:state", PREV = "psydev:state:prev", PRE = "psydev:state:pre-migrate-v";
  var KINDS = ["feel", "life", "daily", "dignity", "chant", "experiment", "note", "role", "process", "grow", "pivot"];
  var STAGES = ["diplomat", "expert", "achiever", "pluralist", "strategist", "construct-aware", "unitive"];

  /* ---------- dates (local, never UTC) ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dayKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function isoLocal(d) {
    var off = -d.getTimezoneOffset(), s = off >= 0 ? "+" : "-", a = Math.abs(off);
    return dayKey(d) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()) + s + pad(Math.floor(a / 60)) + ":" + pad(a % 60);
  }
  /* whole local calendar days between two dates (DST-safe: compares calendar dates) */
  function daysBetween(a, b) {
    var x = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()), y = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((y - x) / 864e5);
  }

  /* ---------- shape ---------- */
  function fresh() {
    return { schemaVersion: SCHEMA, savedAt: null, settings: { term: "b", focus: null, onboarded: false, last: { tab: "study", route: "study" } }, entries: [], backup: { lastExport: null } };
  }
  function validate(s) {
    var errs = [];
    if (!s || typeof s !== "object") return ["state is not an object"];
    if (typeof s.schemaVersion !== "number") errs.push("schemaVersion missing");
    if (!s.settings || typeof s.settings !== "object") errs.push("settings missing");
    else {
      if (s.settings.term !== "b" && s.settings.term !== "p") errs.push("settings.term invalid");
      if (s.settings.focus !== null && STAGES.indexOf(s.settings.focus) < 0) errs.push("settings.focus invalid");
    }
    if (!Array.isArray(s.entries)) errs.push("entries is not a list");
    else s.entries.forEach(function (e, i) {
      if (!e || typeof e.id !== "string") errs.push("entries[" + i + "].id missing");
      else if (KINDS.indexOf(e.kind) < 0) errs.push("entries[" + i + "].kind invalid");
      else if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date || "")) errs.push("entries[" + i + "].date invalid");
      else if (!e.data || typeof e.data !== "object") errs.push("entries[" + i + "].data missing");
    });
    if (!s.backup || typeof s.backup !== "object") errs.push("backup missing");
    return errs;
  }
  /* migrations: one function per step; v0 = an object with no schemaVersion but entries */
  var MIGRATE = {
    0: function (s) { var n = fresh(); n.entries = Array.isArray(s.entries) ? s.entries : []; if (s.settings) { for (var k in s.settings) n.settings[k] = s.settings[k]; } n.schemaVersion = 1; return n; }
  };
  function migrate(s) {
    var v = typeof s.schemaVersion === "number" ? s.schemaVersion : 0, out = s, steps = [];
    if (v > SCHEMA) throw new Error("This backup comes from a newer version of PsyDev (schema " + v + ").");
    while (v < SCHEMA) { steps.push(v); out = MIGRATE[v](out); v = out.schemaVersion; }
    return { state: out, steps: steps };
  }

  /* ---------- reducer (pure) ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function reduce(s, type, p) {
    var n;
    switch (type) {
      case "settings/setTerm": if (p !== "b" && p !== "p") return s; n = clone(s); n.settings.term = p; return n;
      case "settings/setFocus": if (p !== null && STAGES.indexOf(p) < 0) return s; n = clone(s); n.settings.focus = p; return n;
      case "settings/onboarded": n = clone(s); n.settings.onboarded = true; return n;
      case "settings/setLast": n = clone(s); n.settings.last = { tab: p.tab, route: p.route }; return n;
      case "entries/add":
        if (!p || KINDS.indexOf(p.kind) < 0) return s;
        n = clone(s); n.entries.push({ id: p.id, kind: p.kind, date: p.date, ts: p.ts, data: clone(p.data || {}) }); return n;
      case "entries/update":
        n = clone(s); n.entries = n.entries.map(function (e) { return e.id === p.id ? { id: e.id, kind: e.kind, date: e.date, ts: e.ts, edited: p.ts, data: clone(p.data) } : e; }); return n;
      case "entries/remove": n = clone(s); n.entries = n.entries.filter(function (e) { return e.id !== p; }); return n;
      case "backup/exported": n = clone(s); n.backup.lastExport = p; return n;
      case "state/replace": return clone(p);
      default: if (typeof console !== "undefined") console.warn("PsyDev: unknown action " + type); return s;
    }
  }

  /* ---------- selectors ---------- */
  var sel = {
    entriesNewestFirst: function (s) { return s.entries.slice().sort(function (a, b) { return a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0; }); },
    entriesByKind: function (s, k) { return sel.entriesNewestFirst(s).filter(function (e) { return e.kind === k; }); },
    todayKey: function (now) { return dayKey(now || new Date()); },
    backupDue: function (s, now) {
      now = now || new Date();
      if (!s.entries.length) return false;
      var last = s.backup.lastExport ? new Date(s.backup.lastExport) : null;
      var unsaved = s.entries.filter(function (e) { return !last || new Date(e.ts) > last; });
      if (!unsaved.length) return false;
      if (!last) return s.entries.length >= 5 || daysBetween(new Date(unsaved.reduce(function (m, e) { return e.ts < m ? e.ts : m; }, unsaved[0].ts)), now) > 30;
      return daysBetween(last, now) > 30;
    }
  };

  /* ---------- store ---------- */
  var state = fresh(), subs = [], status = { s: "loading", msg: "" }, loaded = false, raw = null, timer = null, store = null;
  function getStore() { try { var t = "psydev:t"; window.localStorage.setItem(t, "1"); window.localStorage.removeItem(t); return window.localStorage; } catch (e) { return null; } }
  function emit() { subs.forEach(function (f) { try { f(state); } catch (e) { if (typeof console !== "undefined") console.error(e); } }); }
  function load() {
    store = getStore();
    if (!store) { status = { s: "error", msg: "This browser isn't letting PsyDev save anything (private mode or storage turned off). You can read and practice, but nothing you write will be kept." }; loaded = false; emit(); return status; }
    try { raw = store.getItem(KEY); } catch (e) { status = { s: "error", msg: "PsyDev couldn't read its saved notes." }; emit(); return status; }
    if (raw === null) { state = fresh(); loaded = true; status = { s: "empty", msg: "" }; emit(); return status; }
    var parsed;
    try { parsed = JSON.parse(raw); } catch (e) { status = { s: "error", msg: "Your saved notes couldn't be read (the stored text is damaged). Nothing has been changed. Download what's stored before doing anything else." }; emit(); return status; }
    try {
      var m = migrate(parsed);
      if (m.steps.length) { try { store.setItem(PRE + m.steps[0], raw); } catch (e) { throw new Error("Couldn't keep a safety copy before updating your notes."); } }
      var errs = validate(m.state);
      if (errs.length) throw new Error("Your saved notes didn't pass a check (" + errs[0] + "). Nothing has been changed.");
      state = m.state; loaded = true; status = { s: state.entries.length ? "ready" : "empty", msg: "" }; emit(); return status;
    } catch (e) { status = { s: "error", msg: e.message }; loaded = false; emit(); return status; }
  }
  function persist() {
    if (!loaded || !store) return;
    try {
      var prev = store.getItem(KEY);
      state.savedAt = isoLocal(new Date());
      store.setItem(KEY, JSON.stringify(state));
      if (prev) store.setItem(PREV, prev);
    } catch (e) {
      status = { s: status.s, msg: /quota/i.test(String(e && (e.name + e.message))) ? "This browser is out of space for PsyDev. Export a backup, then remove some older entries." : "Couldn't save just now. Your words are still on screen." };
      emit();
    }
  }
  function dispatch(type, payload) {
    var next = reduce(state, type, payload);
    if (next === state) return state;
    state = next;
    if (status.s === "empty" && state.entries.length) status = { s: "ready", msg: "" };
    clearTimeout(timer); timer = setTimeout(persist, 400);
    emit(); return state;
  }
  function newId() { return "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function makeEntry(kind, data, now) { now = now || new Date(); return { id: newId(), kind: kind, date: dayKey(now), ts: isoLocal(now), data: data }; }

  /* ---------- export / import ---------- */
  function exportText() { var s = clone(state); s.savedAt = isoLocal(new Date()); return JSON.stringify(s, null, 1); }
  function exportName(now) { return "psydev-backup-" + dayKey(now || new Date()) + ".json"; }
  function prepareImport(text) {
    var p; try { p = JSON.parse(text); } catch (e) { return { ok: false, msg: "That file isn't a PsyDev backup (it isn't valid JSON)." }; }
    var m; try { m = migrate(p); } catch (e) { return { ok: false, msg: e.message }; }
    var errs = validate(m.state); if (errs.length) return { ok: false, msg: "That backup didn't pass a check: " + errs[0] + "." };
    var have = {}; state.entries.forEach(function (e) { have[e.id] = 1; });
    var added = m.state.entries.filter(function (e) { return !have[e.id]; }).length;
    var lost = state.entries.filter(function (e) { return !m.state.entries.some(function (x) { return x.id === e.id; }); }).length;
    return { ok: true, state: m.state, summary: { entries: m.state.entries.length, added: added, removed: lost, term: m.state.settings.term } };
  }

  /* ---------- self test (run during verification only) ---------- */
  function selfTest() {
    var r = [], ok = function (c, m) { r.push((c ? "PASS " : "FAIL ") + m); };
    var s0 = fresh();
    ok(validate(s0).length === 0, "fresh state validates");
    var s1 = reduce(s0, "settings/setTerm", "p"); ok(s1.settings.term === "p" && s0.settings.term === "b", "setTerm is pure");
    ok(reduce(s1, "settings/setTerm", "x") === s1, "setTerm rejects bad value");
    var s2 = reduce(s1, "settings/setFocus", "achiever"); ok(s2.settings.focus === "achiever", "setFocus");
    ok(reduce(s2, "settings/setFocus", "buddha") === s2, "setFocus rejects non-stage");
    ok(reduce(s2, "settings/onboarded").settings.onboarded === true, "onboarded");
    ok(reduce(s2, "settings/setLast", { tab: "practice", route: "practice" }).settings.last.tab === "practice", "setLast");
    var e = { id: "t1", kind: "daily", date: "2026-01-01", ts: "2026-01-01T09:00:00-06:00", data: { a: "synthetic" } };
    var s3 = reduce(s2, "entries/add", e); ok(s3.entries.length === 1 && s2.entries.length === 0, "add is pure");
    ok(reduce(s3, "entries/add", { id: "x", kind: "bogus" }) === s3, "add rejects unknown kind");
    ok(reduce(s2, "entries/add", { id: "p1", kind: "pivot", date: "2026-01-02", ts: "2026-01-02T08:00:00-06:00", data: { pValue: "synthetic" } }).entries.length === 1, "pivot entries are accepted");
    ok(reduce(s2, "entries/add", { id: "r1", kind: "role", date: "2026-01-02", ts: "2026-01-02T08:00:00-06:00", data: { stageId: "expert" } }).entries.length === 1, "role entries are accepted");
    var s4 = reduce(s3, "entries/update", { id: "t1", ts: "2026-01-02T09:00:00-06:00", data: { a: "edited" } }); ok(s4.entries[0].data.a === "edited" && s3.entries[0].data.a === "synthetic", "update is pure");
    ok(reduce(s4, "entries/remove", "t1").entries.length === 0, "remove");
    ok(reduce(s4, "backup/exported", "2026-01-03T10:00:00-06:00").backup.lastExport, "exported");
    ok(reduce(s4, "nope") === s4, "unknown action ignored");
    ok(reduce(s4, "settings/setTerm", "p").settings.focus === "achiever", "computed changes never touch focus");
    /* validation and migration */
    ok(validate({}).length > 0, "empty object fails validation");
    ok(validate({ schemaVersion: 1, settings: { term: "b", focus: null }, entries: [{ id: "a", kind: "daily", date: "bad", data: {} }], backup: {} }).length > 0, "bad date caught");
    var mg = migrate({ entries: [e] }); ok(mg.state.schemaVersion === 1 && mg.state.entries.length === 1 && mg.steps[0] === 0, "migrate v0 to v1");
    var threw = false; try { migrate({ schemaVersion: 99 }); } catch (x) { threw = true; } ok(threw, "newer schema refused");
    /* dates */
    ok(dayKey(new Date(2026, 0, 1, 23, 59)) === "2026-01-01" && dayKey(new Date(2026, 0, 2, 0, 0)) === "2026-01-02", "midnight boundary is local");
    ok(daysBetween(new Date(2026, 2, 7, 23, 0), new Date(2026, 2, 9, 1, 0)) === 2, "day count across DST weekend");
    /* backup reminder */
    var b = fresh(); ok(!sel.backupDue(b, new Date(2026, 0, 10)), "no reminder when empty");
    for (var i = 0; i < 5; i++) b = reduce(b, "entries/add", { id: "b" + i, kind: "note", date: "2026-01-0" + (i + 1), ts: "2026-01-0" + (i + 1) + "T08:00:00-06:00", data: {} });
    ok(sel.backupDue(b, new Date(2026, 0, 6)), "reminder after 5 entries and no export");
    var b2 = reduce(b, "backup/exported", "2026-01-06T08:00:00-06:00"); ok(!sel.backupDue(b2, new Date(2026, 0, 20)), "no reminder right after export");
    b2 = reduce(b2, "entries/add", { id: "late", kind: "note", date: "2026-01-07", ts: "2026-01-07T08:00:00-06:00", data: {} });
    ok(sel.backupDue(b2, new Date(2026, 1, 10)), "reminder after a multi-day gap");
    /* export/import round trip on a synthetic state */
    var keep = state; state = b2; var txt = exportText(); var imp = prepareImport(txt); state = keep;
    ok(imp.ok && JSON.stringify(imp.state.entries) === JSON.stringify(b2.entries) && JSON.stringify(imp.state.settings) === JSON.stringify(b2.settings), "export then import is identical");
    ok(!prepareImport("{not json").ok, "import rejects damaged file");
    var fails = r.filter(function (x) { return x.indexOf("FAIL") === 0; }).length;
    return { passed: r.length - fails, failed: fails, results: r };
  }

  return {
    load: load, getState: function () { return state; }, dispatch: dispatch,
    subscribe: function (f) { subs.push(f); return function () { subs = subs.filter(function (g) { return g !== f; }); }; },
    status: function () { return status; }, rawStored: function () { return raw; }, isLoaded: function () { return loaded; },
    sel: sel, makeEntry: makeEntry, exportText: exportText, exportName: exportName, prepareImport: prepareImport,
    STAGES: STAGES, KINDS: KINDS, selfTest: selfTest, ui: {}
  };
})();

