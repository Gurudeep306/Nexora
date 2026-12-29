const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { all, get, run } = require("../db");
const { requireAuthenticatedUser } = require("../middleware/auth");
const { hasAnyAdminPerm } = require("../authz/permissions");
const sitemap = require("../sitemap");
const { peekSettings } = require("../authz/site-settings");
const { invalidateNexusUser } = require("../nexus/user-cache");
const { queryBank, relatedTo } = require("../gate/notes-bank");

/*
 * GATE Notes — the course reader's API.
 *
 * Content is compiled by scripts/build-gate-notes.js into src/gate/notes/
 * (<subject>.json + _search.json) and served read-only from memory:
 *
 *   GET /api/gate/notes                       subjects (cards for the grid)
 *   GET /api/gate/notes/search?q=             lessons matching every term
 *   GET /api/gate/notes/:subject              chapter / lesson tree
 *   GET /api/gate/notes/:subject/bank?q=      the question bank: worked examples, practice, PYQs
 *   GET /api/gate/notes/:subject/bank/related?kind=&id=   questions of every kind related to one
 *   GET /api/gate/questions/:id/related       for a PYQ: related examples, practice and PYQs in the notes
 *   GET /api/gate/notes/:subject/:lesson      one lesson: AST, its practice
 *                                             questions and viz specs, prev/next
 *   GET /api/gate/questions/:id/teaching      the lesson blocks that teach a PYQ
 *                                             (from the coverage map, _coverage.json)
 *
 * Subjects marked hidden in _meta.json exist only for staff; Admin → Site map
 * (gate.notes.<id>) decides who else sees each subject. Lesson
 * `sources` never reach the compiled files, so they cannot leak from here.
 *
 * Per-user study state (signed in only, scoped to the session user):
 *
 *   GET /api/gate/me/notes-progress[?subject=]          { "subject/lesson": { completed, scrollPct, bookmarked, updatedAt } }
 *   PUT /api/gate/me/notes-progress/:subject/:lesson    { completed?, scrollPct?, bookmarked? }
 */

const DIR = path.join(__dirname, "..", "gate", "notes");
const RELOAD = process.env.NODE_ENV !== "production";

let store = null;
let signature = "";

function currentSignature() {
  try {
    return fs
      .readdirSync(DIR)
      .filter((f) => f.endsWith(".json"))
      .sort()
      .map((f) => `${f}:${fs.statSync(path.join(DIR, f)).mtimeMs}`)
      .join("|");
  } catch {
    return "";
  }
}

function build() {
  const subjects = new Map();
  let search = [];
  let coverage = {};
  const i18n = new Map();
  let files = [];
  try {
    files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).sort();
  } catch {
    /* no notes compiled yet */
  }
  for (const f of files) {
    try {
      const doc = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
      if (f === "_coverage.json") {
        coverage = doc.subjects || {};
      } else if (f === "_search.json") {
        search = (doc.entries || []).map((e) => ({ ...e, _hay: [e.title, e.chapter, ...(e.headings || []), e.text].join(" \u0000 ").toLowerCase() }));
      } else if (f.startsWith("_i18n.") && doc.version === 1 && doc.subject && doc.lang) {
        // Other languages and lecture scripts (docs/lecture/DESIGN.md): subject → lang → document.
        if (!i18n.has(doc.subject)) i18n.set(doc.subject, new Map());
        i18n.get(doc.subject).set(doc.lang, doc);
      } else if (!f.startsWith("_") && doc.version === 1 && doc.subject?.id) {
        subjects.set(doc.subject.id, view(doc));
      }
    } catch (err) {
      console.error(`[gate-notes] cannot read ${f}: ${err.message}`);
    }
  }
  return { subjects, search, coverage, i18n, lentTo: shareLessons(subjects) };
}

/**
 * A chapter may show lessons of another subject ("shared" in its _meta.json; SQL inside Databases).
 * They are listed with `subject`, read at their own address and have one progress.
 * Returns which subjects show each of them ("sql/inner-join" → ["dbms"]).
 */
function shareLessons(subjects) {
  const lentTo = new Map();
  const summaries = new Map();
  for (const [id, s] of subjects) for (const ch of s.tree.chapters) for (const l of ch.lessons) summaries.set(`${id}/${l.id}`, { ...l, subject: id });
  for (const [id, s] of subjects) {
    for (const ch of s.tree.chapters) {
      if (!ch.shared) continue;
      ch.lessons = ch.shared.map((ref) => summaries.get(ref)).filter(Boolean);
      delete ch.shared;
      for (const l of ch.lessons) {
        const ref = `${l.subject}/${l.id}`;
        lentTo.set(ref, [...(lentTo.get(ref) || []), id]);
        s.card.lessonCount++;
        s.card.est_minutes += l.est_minutes || 0;
      }
    }
  }
  return lentTo;
}

/* ── Languages ─────────────────────────────────────────────────────────── */

const LANG_IDS = ["en", "hinglish", "hi"];
const pickLang = (q) => (LANG_IDS.includes(String(q || "")) ? String(q) : "en");

/** The languages a lesson can be read in, and those with a lecture. */
function languagesOf(i18n, subject, lesson) {
  const docs = i18n.get(subject);
  const languages = ["en"];
  const lectures = [];
  for (const lang of LANG_IDS) {
    const d = docs?.get(lang);
    if (d?.lessons?.[lesson]) languages.push(lang);
    if (d?.lectures?.[lesson]) lectures.push(lang);
  }
  return { languages, lectures };
}

/** The lesson payload in `lang`: translated text and scene captions merged over the English. */
function inLanguage(entry, i18n, subject, lessonId, lang) {
  const d = lang === "en" ? null : i18n.get(subject)?.get(lang);
  const t = d?.lessons?.[lessonId];
  const extra = { lang: t ? lang : "en", ...languagesOf(i18n, subject, lessonId) };
  if (!t) return { ...entry, ...extra };
  const viz = {};
  for (const [name, spec] of Object.entries(entry.viz)) {
    const v = d.viz?.[name];
    viz[name] = v
      ? { ...spec, title: v.title, ...(v.intro ? { intro: v.intro } : {}), steps: (spec.steps || []).map((st, i) => ({ ...st, caption: v.captions[i] ?? st.caption })) }
      : spec;
  }
  const lesson = { ...entry.lesson, title: t.title, outline: t.outline, blocks: t.blocks, body: t.body, ...(t.stale ? { stale: true } : {}) };
  return { ...entry, lesson, viz, ...extra };
}

/** Derived, response-ready shapes for one compiled subject. */
// The animation that stands for a subject on the notes front page (drawn at
// its first frame). A subject can name one with `signature_viz` in its
// _meta.json; otherwise these, otherwise its first animation.
const SIGNATURE_VIZ = { dl: "gate-symbols", dm: "truth-table-build" };
function signatureOf(doc) {
  const viz = doc.viz || {};
  const id = [doc.subject.signature_viz, SIGNATURE_VIZ[doc.subject.id], Object.keys(viz)[0]].find((k) => k && viz[k]);
  return id ? { signature: { id, spec: viz[id] } } : {};
}

function view(doc) {
  const s = doc.subject;
  const order = [];
  const chapters = doc.chapters.map((ch) => ({
    id: ch.id,
    n: ch.n,
    title: ch.title,
    ...(ch.summary ? { summary: ch.summary } : {}),
    ...(ch.shared ? { shared: ch.shared } : {}),
    lessons: ch.lessons.map((id) => {
      const l = doc.lessons[id];
      order.push(id);
      return {
        id,
        title: l.title,
        order: l.order,
        est_minutes: l.est_minutes,
        difficulty: l.difficulty,
        ...(l.status !== "published" ? { status: l.status } : {}),
        prerequisites: l.prerequisites,
        pyq_topics: l.pyq_topics,
        pyqCount: (l.pyqLinks || l.pyqs).length,
        practiceCount: l.practice.length + (l.solves?.length ?? 0),
      };
    }),
  }));
  const lessonCount = order.length;
  const card = {
    id: s.id,
    title: s.title,
    order: s.order,
    icon: s.icon,
    color: s.color,
    description: s.description,
    exam: s.exam,
    // A subject with no lesson to read yet stays out of members' lists (staff still see it).
    ...(s.hidden || lessonCount === 0 ? { hidden: true } : {}),
    chapterCount: chapters.length,
    lessonCount,
    est_minutes: order.reduce((n, id) => n + (doc.lessons[id].est_minutes || 0), 0),
    coverage: s.coverage || { total: 0, covered: 0 },
    ...signatureOf(doc),
  };
  const brief = (id) => (id ? { id, title: doc.lessons[id].title, chapter: doc.lessons[id].chapter } : null);
  const lessons = new Map();
  order.forEach((id, i) => {
    const l = doc.lessons[id];
    const ch = chapters.find((c) => c.id === l.chapter);
    lessons.set(id, {
      lesson: l,
      chapter: { id: ch.id, n: ch.n, title: ch.title },
      practice: Object.fromEntries(l.practice.map((q) => [q, doc.practice[q]]).filter(([, q]) => q)),
      ...(l.solves ? { solves: Object.fromEntries(l.solves.map((q) => [q, doc.solves?.[q]]).filter(([, q]) => q)) } : {}),
      viz: Object.fromEntries(l.viz.map((v) => [v, doc.viz[v]]).filter(([, v]) => v)),
      ...(l.machines ? { machines: Object.fromEntries(l.machines.map((v) => [v, doc.machines?.[v]]).filter(([, v]) => v)) } : {}),
      ...(l.strings ? { strings: Object.fromEntries(l.strings.map((v) => [v, doc.strings?.[v]]).filter(([, v]) => v)) } : {}),
      ...(l.patterns ? { patterns: Object.fromEntries(l.patterns.map((v) => [v, doc.patterns?.[v]]).filter(([, v]) => v)) } : {}),
      ...(l.regex ? { regex: Object.fromEntries(l.regex.map((v) => [v, doc.regex?.[v]]).filter(([, v]) => v)) } : {}),
      prev: brief(order[i - 1]),
      next: brief(order[i + 1]),
    });
  });
  return { card, tree: { subject: card, chapters }, lessons };
}

function load() {
  if (store && !RELOAD) return store;
  const sig = currentSignature();
  if (!store || sig !== signature) {
    signature = sig;
    store = build();
  }
  return store;
}

/** May this visitor see this subject in Admin → Site map (gate.notes.<id>)? */
const partOpen = (req, id) => sitePartOpen(req, `gate.notes.${id}`);

/** The same for any part of the site map ("learn.dsa.arrays"); a part it doesn't list is open. */
function sitePartOpen(req, partId) {
  const part = sitemap.BY_ID.get(partId);
  if (!part) return true;
  const mode = sitemap.effectiveModes(peekSettings())[part.id];
  return sitemap.allowed(mode, { owner: req.access?.role === "owner", staff: hasAnyAdminPerm(req) }, part);
}

/**
 * Visible subject view, or null (unknown, or hidden from this visitor). A lesson of a hidden subject
 * is open when a subject this visitor sees shows it (shareLessons).
 */
function subjectFor(req, id, lesson) {
  const { subjects, lentTo } = load();
  const s = subjects.get(String(id || ""));
  if (!s) return null;
  if (s.card.hidden && !hasAnyAdminPerm(req)) {
    const shown = lesson ? lentTo.get(`${id}/${lesson}`) || [] : [];
    if (!shown.some((x) => subjectFor(req, x))) return null;
  }
  if (!partOpen(req, s.card.id ?? id)) return null;
  return s;
}

/** Quoted phrases stay together; everything else is an AND term. */
function terms(q) {
  const out = [];
  const re = /"([^"]+)"|(\S+)/g;
  let m;
  while ((m = re.exec(q))) {
    const t = (m[1] || m[2]).toLowerCase().trim();
    if (t) out.push(t);
  }
  return out.slice(0, 8);
}

function snippet(text, words) {
  const lower = text.toLowerCase();
  let at = -1;
  for (const w of words) {
    at = lower.indexOf(w);
    if (at >= 0) break;
  }
  if (at < 0) return text.slice(0, 160);
  const start = Math.max(0, at - 60);
  return `${start > 0 ? "…" : ""}${text.slice(start, start + 180).trim()}${start + 180 < text.length ? "…" : ""}`;
}

const fail = (res, status, error) => res.status(status).json({ ok: false, error });
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch((err) => {
    console.error(`[gate-notes] ${req.method} ${req.path}: ${err.message}`);
    if (!res.headersSent) fail(res, 500, "Something went wrong");
  });

/* Small per-user fixed-window limiter (keyed by the session username). */
function userLimiter(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.sessionUser.username;
    const now = Date.now();
    let h = hits.get(key);
    if (!h || now - h.start >= windowMs) {
      h = { start: now, n: 0 };
      hits.set(key, h);
      if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k);
    }
    if (++h.n > max) return fail(res, 429, "Too many requests — please slow down.");
    next();
  };
}

const HL_COLORS = new Set(["yellow", "green", "blue", "pink"]);
const HL_MAX_PER_USER = 3000;
const HL_QUOTE_MAX = 4000;
/*
 * Highlights work in every course. A written lesson is { subject, lesson } as
 * in the notes; the other courses' lessons live in the client:
 *   learn:<topic> / <page>   DSA, programming languages and AI lessons
 *   eng / <nn-nn>            How Software Works
 *   page / <address>         any other page of the site (questions, problems, posts, jobs …)
 * Their names and address come with the highlight and are kept with it.
 */
const HL_LEARN_RE = /^learn:([a-z0-9][a-z0-9-]{0,79})$/;
const HL_PAGE_RE = /^[a-z0-9][a-z0-9_.-]{0,79}$/i;
const HL_ENG_RE = /^\d{2}-\d{2}$/;
const HL_SITE_RE = /^\/[A-Za-z0-9/_.~:@%+-]{0,199}$/;
// An address on this site: never another site's ("//evil.example") and no fragment (#hl=<id> is added).
const HL_HREF_RE = /^\/(?![/\\])[^\s#\\<>"'`]{0,300}$/;
const hlShape = (r) => ({
  id: r.id,
  subject: r.subject,
  lesson: r.lesson,
  block: r.block,
  quote: r.quote,
  prefix: r.prefix,
  suffix: r.suffix,
  color: r.color,
  note: r.note,
  createdAt: Number(r.created_at) || 0,
  updatedAt: Number(r.updated_at) || 0,
  ...(r.href ? { href: r.href } : {}),
});
/** A string field, trimmed to `max`; undefined when absent, null when the wrong type. */
const str = (v, max) => (v === undefined ? undefined : typeof v === "string" ? v.slice(0, max) : null);

/** Check questions a reader answers (right or wrong) to finish a lesson. */
const CHECKS_TO_FINISH = 5;
const parseChecked = (v) => {
  try {
    const a = JSON.parse(v || "[]");
    return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};
const progressShape = (r) => ({
  completed: !!r.completed,
  scrollPct: Number(r.scroll_pct) || 0,
  bookmarked: !!r.bookmarked,
  read: !!r.read_at,
  checked: parseChecked(r.checked),
  updatedAt: Number(r.updated_at) || 0,
});

function createGateNotesRouter() {
  const router = express.Router();
  const auth = requireAuthenticatedUser;
  const progressLimit = userLimiter(60, 60 * 1000);
  const cache = (_req, res, next) => {
    res.set("Cache-Control", "private, max-age=60");
    next();
  };

  router.get("/api/gate/notes", cache, (req, res) => {
    const staff = hasAnyAdminPerm(req);
    const subjects = [...load().subjects.values()]
      .map((s) => s.card)
      .filter((c) => (staff || !c.hidden) && partOpen(req, c.id))
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
    res.json({ ok: true, subjects });
  });

  router.get("/api/gate/notes/search", (req, res) => {
    const words = terms(String(req.query.q || "").slice(0, 200));
    if (!words.length) return res.json({ ok: true, results: [] });
    const staff = hasAnyAdminPerm(req);
    const { subjects, search } = load();
    const results = [];
    for (const e of search) {
      if (e.hidden && !staff && !subjectFor(req, e.s, e.l)) continue;
      if (!partOpen(req, e.s)) continue;
      if (!words.every((w) => e._hay.includes(w))) continue;
      const s = subjects.get(e.s);
      if (!s) continue;
      const inTitle = words.filter((w) => e.title.toLowerCase().includes(w)).length;
      results.push({
        subject: e.s,
        subjectTitle: s.card.title,
        lesson: e.l,
        title: e.title,
        chapter: e.chapter,
        snippet: snippet(e.text, words),
        _rank: inTitle,
      });
    }
    results.sort((a, b) => b._rank - a._rank);
    res.set("Cache-Control", "private, max-age=60");
    res.json({ ok: true, results: results.slice(0, 20).map(({ _rank, ...r }) => r) });
  });

  router.get("/api/gate/notes/:subject", cache, (req, res) => {
    const s = subjectFor(req, req.params.subject);
    if (!s) return fail(res, 404, "Unknown subject");
    res.json({ ok: true, ...s.tree });
  });

  // The GATE bank, loaded lazily: it is large and most notes requests never need it.
  const find = (id) => {
    try {
      return require("./gate").findGateQuestion(id);
    } catch {
      return null;
    }
  };

  /* Questions of every kind related to one (src/gate/notes-bank.js, relatedTo). */
  router.get("/api/gate/notes/:subject/bank/related", cache, (req, res) => {
    const s = subjectFor(req, req.params.subject);
    if (!s) return fail(res, 404, "Unknown subject");
    const related = relatedTo(s, find, String(req.query.kind || ""), String(req.query.id || ""));
    if (!related) return fail(res, 404, "Unknown question");
    res.json({ ok: true, subject: s.card.id, related });
  });

  /* The subject's question bank (src/gate/notes-bank.js): one search over every example and question. */
  router.get("/api/gate/notes/:subject/bank", cache, (req, res) => {
    const s = subjectFor(req, req.params.subject);
    if (!s) return fail(res, 404, "Unknown subject");
    const { q, kind, lesson, type, offset, limit } = req.query;
    res.json({ ok: true, ...queryBank(s, find, { q: String(q || "").slice(0, 200), kind: String(kind || ""), lesson: String(lesson || ""), type: String(type || ""), offset, limit }) });
  });

  router.get("/api/gate/notes/:subject/:lesson", cache, (req, res) => {
    const s = subjectFor(req, req.params.subject, req.params.lesson);
    if (!s) return fail(res, 404, "Unknown subject");
    const l = s.lessons.get(req.params.lesson);
    if (!l) return fail(res, 404, "Unknown lesson");
    res.json({ ok: true, subject: s.card, ...inLanguage(l, load().i18n, s.card.id, req.params.lesson, pickLang(req.query.lang)) });
  });

  /* The lesson's lecture script in a language (docs/lecture/DESIGN.md). */
  router.get("/api/gate/notes/:subject/:lesson/lecture", cache, (req, res) => {
    const s = subjectFor(req, req.params.subject, req.params.lesson);
    if (!s) return fail(res, 404, "Unknown subject");
    if (!s.lessons.has(req.params.lesson)) return fail(res, 404, "Unknown lesson");
    const lang = pickLang(req.query.lang);
    const parts = load().i18n.get(s.card.id)?.get(lang)?.lectures?.[req.params.lesson];
    if (!parts) return fail(res, 404, "No lecture in this language yet");
    res.json({ ok: true, lesson: req.params.lesson, lang, parts, audio: null });
  });

  /* Which lesson blocks teach a PYQ (for "Concepts this tests" and mistake links). */
  /* A past GATE question anywhere on the site: what the notes hold that is related to it. */
  router.get("/api/gate/questions/:id/related", cache, (req, res) => {
    const id = String(req.params.id || "");
    const out = [];
    for (const sid of load().subjects.keys()) {
      const s = subjectFor(req, sid);
      if (!s) continue;
      const related = relatedTo(s, find, "pyq", id);
      if (related) out.push({ subject: sid, subjectTitle: s.card.title, related });
    }
    res.json({ ok: true, id, subjects: out });
  });

  router.get("/api/gate/questions/:id/teaching", cache, (req, res) => {
    const id = String(req.params.id || "");
    const teaching = [];
    for (const [sid, cov] of Object.entries(load().coverage)) {
      const s = subjectFor(req, sid);
      if (!s) continue;
      for (const x of cov.byPyq?.[id] || []) {
        if (!x.blocks.length) continue;
        teaching.push({ subject: sid, subjectTitle: s.card.title, lesson: x.lesson, title: x.title, blocks: x.blocks });
      }
    }
    res.json({ ok: true, id, teaching });
  });

  /* ── Per-user study state ── */

  /*
    Past GATE questions waiting for you (Courses plan §7): the questions linked to
    the lessons you have finished that you have not tried yet. Two plain queries,
    never a join (the stores may be separate databases).
  */
  router.get("/api/gate/me/waiting", auth, wrap(async (req, res) => {
    const user = req.sessionUser.username;
    const done = await all(
      "SELECT subject, lesson, updated_at FROM gate_notes_progress WHERE username=? AND completed=1 ORDER BY updated_at DESC LIMIT 500",
      [user],
    );
    const links = []; // { id, subject, lesson, lessonTitle }
    const seen = new Set();
    for (const r of done) {
      const s = subjectFor(req, r.subject, r.lesson);
      const l = s?.lessons.get(r.lesson)?.lesson;
      if (!l) continue;
      for (const q of l.pyqLinks || []) {
        if (seen.has(q.id)) continue;
        seen.add(q.id);
        links.push({ id: q.id, year: q.year ?? null, subject: r.subject, lesson: r.lesson, lessonTitle: l.title });
      }
    }
    const tried = new Set();
    for (let i = 0; i < links.length; i += 200) {
      const ids = links.slice(i, i + 200).map((x) => x.id);
      const rows = await all(
        `SELECT DISTINCT question_id FROM gate_attempts WHERE username=? AND question_id IN (${ids.map(() => "?").join(",")})`,
        [user, ...ids],
      );
      for (const row of rows) tried.add(row.question_id);
    }
    const waiting = links.filter((x) => !tried.has(x.id));
    res.json({ ok: true, lessons: done.length, total: links.length, count: waiting.length, items: waiting.slice(0, 8) });
  }));

  router.get("/api/gate/me/notes-progress", auth, wrap(async (req, res) => {
    const subject = typeof req.query.subject === "string" && req.query.subject ? req.query.subject : null;
    const rows = await all(
      `SELECT subject, lesson, completed, scroll_pct, bookmarked, read_at, checked, updated_at FROM gate_notes_progress
       WHERE username=?${subject ? " AND subject=?" : ""} LIMIT 5000`,
      subject ? [req.sessionUser.username, subject] : [req.sessionUser.username],
    );
    const progress = {};
    for (const r of rows) progress[`${r.subject}/${r.lesson}`] = progressShape(r);
    res.json({ ok: true, progress });
  }));

  // A lesson is done when it has been read to the end and its check questions
  // answered (docs/courses/PLAN.md §4): at least CHECKS_TO_FINISH of them, or
  // all when it has fewer (some lessons carry 60). The server decides and
  // marks it done by itself the moment both are true. Answers count whether
  // right or wrong; trying is what matters here.
  router.put("/api/gate/me/notes-progress/:subject/:lesson", auth, progressLimit, wrap(async (req, res) => {
    const s = subjectFor(req, req.params.subject, req.params.lesson);
    const lesson = s && s.lessons.get(req.params.lesson);
    if (!lesson) return fail(res, 404, "Unknown lesson");
    const b = req.body;
    if (!b || typeof b !== "object" || Array.isArray(b)) return fail(res, 400, "Body required");
    for (const k of ["completed", "bookmarked", "reachedEnd"]) {
      if (b[k] !== undefined && typeof b[k] !== "boolean") return fail(res, 400, `${k} must be a boolean`);
    }
    if (b.scrollPct !== undefined && (typeof b.scrollPct !== "number" || !Number.isFinite(b.scrollPct) || b.scrollPct < 0 || b.scrollPct > 100)) {
      return fail(res, 400, "scrollPct must be 0–100");
    }
    const checkIds = [...Object.keys(lesson.practice || {}), ...Object.keys(lesson.solves || {})];
    if (b.checked !== undefined && (typeof b.checked !== "string" || !checkIds.includes(b.checked))) {
      return fail(res, 400, "checked must be one of this lesson's check questions");
    }
    if (b.completed === undefined && b.bookmarked === undefined && b.scrollPct === undefined && b.reachedEnd === undefined && b.checked === undefined) {
      return fail(res, 400, "Nothing to update");
    }
    const user = req.sessionUser.username;
    const prev = await get("SELECT * FROM gate_notes_progress WHERE username=? AND subject=? AND lesson=?", [user, s.card.id, req.params.lesson]);
    const now = Date.now();
    const readAt = prev?.read_at || (b.reachedEnd ? now : null);
    const checked = new Set(parseChecked(prev?.checked));
    if (b.checked) checked.add(b.checked);
    const need = Math.min(checkIds.length, CHECKS_TO_FINISH);
    const answered = checkIds.filter((q) => checked.has(q)).length;
    const earned = !!readAt && answered >= need;
    const before = new Set(parseChecked(prev?.checked));
    const earnedBefore = !!prev?.read_at && checkIds.filter((q) => before.has(q)).length >= need;
    if (b.completed === true && !earned) {
      return fail(res, 409, need ? `Read to the end and answer ${need} check questions first` : "Read to the end first");
    }
    // Done by itself at the moment it is earned; "not done" (false) is the
    // reader's own choice and stays until they finish it again or say so.
    const completed = b.completed === false ? 0 : prev?.completed || b.completed === true || (earned && !earnedBefore) ? 1 : 0;
    const row = {
      completed,
      scroll_pct: b.scrollPct !== undefined ? Math.round(b.scrollPct) : Number(prev?.scroll_pct) || 0,
      bookmarked: b.bookmarked !== undefined ? (b.bookmarked ? 1 : 0) : Number(prev?.bookmarked) || 0,
      completed_at: completed ? prev?.completed_at || now : null,
      read_at: readAt,
      checked: JSON.stringify([...checked].filter((q) => checkIds.includes(q))),
    };
    await run(
      `INSERT INTO gate_notes_progress(username, subject, lesson, completed, scroll_pct, bookmarked, completed_at, read_at, checked, updated_at)
       VALUES(?,?,?,?,?,?,?,?,?,?)
       ON CONFLICT(username, subject, lesson) DO UPDATE SET
         completed=excluded.completed, scroll_pct=excluded.scroll_pct, bookmarked=excluded.bookmarked,
         completed_at=excluded.completed_at, read_at=excluded.read_at, checked=excluded.checked, updated_at=excluded.updated_at`,
      [user, s.card.id, req.params.lesson, row.completed, row.scroll_pct, row.bookmarked, row.completed_at, row.read_at, row.checked, now],
    );
    if (!!prev?.completed !== !!row.completed) invalidateNexusUser(user);
    res.json({ ok: true, progress: progressShape({ ...row, updated_at: now }), need, answered: Math.min(answered, need) });
  }));

  /* ── Highlights and margin notes ── */

  /** The lesson a highlight is in, when this member may read it (the Site map can hide a course); null otherwise. */
  function highlightLesson(req, subject, lesson) {
    const topic = HL_LEARN_RE.exec(subject)?.[1];
    if (topic) return HL_PAGE_RE.test(lesson) && sitePartOpen(req, `learn.dsa.${topic}`) ? { client: true } : null;
    if (subject === "page") return HL_SITE_RE.test(lesson) ? { client: true } : null;
    if (subject === "eng") return HL_ENG_RE.test(lesson) && sitePartOpen(req, "engineering") ? { client: true } : null;
    const s = subjectFor(req, subject, lesson);
    const l = s && s.lessons.get(lesson);
    return l ? { client: false, subjectTitle: s.card.title, lessonTitle: l.lesson?.title || lesson } : null;
  }

  router.get("/api/gate/me/highlights", auth, wrap(async (req, res) => {
    const q = req.query;
    const subject = typeof q.subject === "string" && q.subject ? q.subject : null;
    const lesson = subject && typeof q.lesson === "string" && q.lesson ? q.lesson : null;
    const where = ["username=?"];
    const args = [req.sessionUser.username];
    if (subject) where.push("subject=?"), args.push(subject);
    if (lesson) where.push("lesson=?"), args.push(lesson);
    const rows = await all(
      `SELECT * FROM gate_notes_highlights WHERE ${where.join(" AND ")} ORDER BY created_at DESC LIMIT ${HL_MAX_PER_USER}`,
      args,
    );
    // Only lessons this member may still read (the Site map can hide a subject).
    const out = [];
    for (const r of rows) {
      const at = highlightLesson(req, r.subject, r.lesson);
      if (!at) continue;
      out.push({ ...hlShape(r), subjectTitle: at.subjectTitle || r.course_title, lessonTitle: at.lessonTitle || r.lesson_title || r.lesson });
    }
    res.json({ ok: true, highlights: out });
  }));

  router.post("/api/gate/me/highlights/:subject/:lesson", auth, progressLimit, wrap(async (req, res) => {
    const at = highlightLesson(req, req.params.subject, req.params.lesson);
    if (!at) return fail(res, 404, "Unknown lesson");
    const b = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : null;
    if (!b) return fail(res, 400, "Body required");
    const quote = str(b.quote, HL_QUOTE_MAX);
    if (typeof quote !== "string" || quote.trim().length < 1) return fail(res, 400, "quote is required");
    const fields = { block: str(b.block, 120), prefix: str(b.prefix, 64), suffix: str(b.suffix, 64), note: str(b.note, 2000), courseTitle: str(b.courseTitle, 160), lessonTitle: str(b.lessonTitle, 200), href: str(b.href, 302) };
    if (Object.values(fields).some((v) => v === null)) return fail(res, 400, "Fields must be text");
    if (at.client && !HL_HREF_RE.test(fields.href ?? "")) return fail(res, 400, "href must be the lesson's address");
    const color = b.color === undefined ? "yellow" : b.color;
    if (!HL_COLORS.has(color)) return fail(res, 400, "Unknown colour");
    const n = await all("SELECT COUNT(*) AS n FROM gate_notes_highlights WHERE username=?", [req.sessionUser.username]);
    if (Number(n[0]?.n) >= HL_MAX_PER_USER) return fail(res, 409, "You have reached the highlight limit. Remove some old ones first.");
    const now = Date.now();
    const row = {
      id: `hl_${crypto.randomBytes(9).toString("base64url")}`,
      username: req.sessionUser.username,
      subject: req.params.subject,
      lesson: req.params.lesson,
      block: fields.block ?? "",
      quote,
      prefix: fields.prefix ?? "",
      suffix: fields.suffix ?? "",
      color,
      note: fields.note ?? "",
      created_at: now,
      updated_at: now,
      course_title: at.client ? fields.courseTitle ?? "" : "",
      lesson_title: at.client ? fields.lessonTitle ?? "" : "",
      href: at.client ? fields.href : "",
    };
    await run(
      `INSERT INTO gate_notes_highlights(id, username, subject, lesson, block, quote, prefix, suffix, color, note, created_at, updated_at, course_title, lesson_title, href)
       VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      Object.values(row),
    );
    res.json({ ok: true, highlight: hlShape(row) });
  }));

  router.patch("/api/gate/me/highlights/:id", auth, progressLimit, wrap(async (req, res) => {
    const b = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : null;
    if (!b) return fail(res, 400, "Body required");
    const set = {};
    if (b.color !== undefined) {
      if (!HL_COLORS.has(b.color)) return fail(res, 400, "Unknown colour");
      set.color = b.color;
    }
    if (b.note !== undefined) {
      const note = str(b.note, 2000);
      if (note === null) return fail(res, 400, "note must be text");
      set.note = note;
    }
    if (!Object.keys(set).length) return fail(res, 400, "Nothing to update");
    set.updated_at = Date.now();
    const cols = Object.keys(set);
    const r = await run(
      `UPDATE gate_notes_highlights SET ${cols.map((c) => `${c}=?`).join(", ")} WHERE id=? AND username=?`,
      [...cols.map((c) => set[c]), String(req.params.id), req.sessionUser.username],
    );
    if (!r || !(r.changes ?? r.rowsAffected)) return fail(res, 404, "Highlight not found");
    const rows = await all("SELECT * FROM gate_notes_highlights WHERE id=? AND username=?", [String(req.params.id), req.sessionUser.username]);
    res.json({ ok: true, highlight: hlShape(rows[0]) });
  }));

  router.delete("/api/gate/me/highlights/:id", auth, progressLimit, wrap(async (req, res) => {
    const r = await run("DELETE FROM gate_notes_highlights WHERE id=? AND username=?", [String(req.params.id), req.sessionUser.username]);
    if (!r || !(r.changes ?? r.rowsAffected)) return fail(res, 404, "Highlight not found");
    res.json({ ok: true });
  }));

  return router;
}

module.exports = { createGateNotesRouter, loadGateNotes: load, shareLessons };
