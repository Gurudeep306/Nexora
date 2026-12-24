/* ========== Guru's citations: only NexoraGuru's own lessons ==========
   A hint or an answer about a GATE question points to the lesson sections
   that teach it (docs/redesign/05-social-live-ai.md §31 and §32.3). The link
   comes from the notes' reviewed coverage map (which lesson blocks teach
   which past question, src/gate/notes/_coverage.json), never from a model or
   the open web, so every cite is a real section a member can open.

   A cite: { subject, subjectTitle, lesson, lessonTitle, heading, headingTitle,
   quote, href }. `heading` is the id of the section (h2) the block sits in;
   `href` opens the lesson at that section. Subjects hidden from members and
   lessons not yet published are never cited. Only teaching blocks are cited
   (definitions, theorems, traps, tricks, …): a worked example, or the
   lesson's own "GATE questions" section, may hold the very question being
   asked, so citing it while it is unsolved would give the answer away. */
const { textOf } = require("../gate/notes-bank");

const QUOTE_MAX = 160;
const TEACHING = new Set(["definition", "theorem", "trap", "derivation", "table", "trick", "proof", "intuition", "why", "note", "viz"]);
const QUESTION_SECTION = /^gate-questions/;

/** Where each block of a lesson sits: block id → { heading id, the block }. */
function blocksOf(body, out = new Map(), at = { section: "" }) {
  for (const n of body || []) {
    if (!n || typeof n !== "object") continue;
    if (n.t === "h" && n.d === 2 && n.id) at.section = n.id;
    if (n.t === "block" && n.id && !out.has(n.id)) out.set(n.id, { section: at.section, block: n });
    if (Array.isArray(n.c)) blocksOf(n.c, out, at);
  }
  return out;
}

const plainQuote = (n) => {
  const t = textOf(n).replace(/\s+/g, " ").replace(/\$/g, "").trim();
  return t.length > QUOTE_MAX ? `${t.slice(0, QUOTE_MAX - 1).trimEnd()}…` : t;
};

const sectionIndex = new WeakMap();
function sectionsOf(entry) {
  let m = sectionIndex.get(entry);
  if (!m) {
    m = blocksOf(entry.lesson.body);
    sectionIndex.set(entry, m);
  }
  return m;
}

/**
 * Lesson sections that teach a GATE question, best first, at most `limit`.
 * `notes` is the loaded notes store ({ subjects, coverage }, routes/gate-notes).
 */
function citesForGate(notes, questionId, limit = 3) {
  const id = String(questionId || "");
  if (!id || !notes) return [];
  const out = [];
  const seen = new Set();
  for (const [sid, cov] of Object.entries(notes.coverage || {})) {
    const s = notes.subjects.get(sid);
    if (!s || s.card.hidden) continue;
    for (const x of cov.byPyq?.[id] || []) {
      const entry = s.lessons.get(x.lesson);
      if (!entry || (entry.lesson.status && entry.lesson.status !== "published")) continue;
      const sections = sectionsOf(entry);
      const outline = entry.lesson.outline || [];
      for (const b of x.blocks || []) {
        const at = sections.get(b.id);
        if (!at || !TEACHING.has(at.block.name) || QUESTION_SECTION.test(at.section)) continue;
        const h = outline.find((o) => o.id === at.section);
        const key = `${sid}/${x.lesson}#${at.section}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          subject: sid,
          subjectTitle: s.card.title,
          lesson: x.lesson,
          lessonTitle: entry.lesson.title,
          heading: at.section || null,
          headingTitle: h?.text || null,
          quote: (at.block.name === "viz" ? "" : plainQuote(at.block.c)) || b.title || at.block.attrs?.title || h?.text || entry.lesson.title,
          href: `/courses/${sid}/${x.lesson}${at.section ? `#n-${at.section}` : ""}`,
        });
        if (out.length >= limit) return out;
      }
    }
  }
  return out;
}

/**
 * Cites for a Guru panel (agent chat) reply: the lesson sections that teach
 * what the member is looking at (docs/redesign/05-social-live-ai.md §32).
 * Only a GATE question page has a reviewed link to lessons today, so other
 * pages get none rather than a guess. Every cite is one of our own lessons.
 */
function citesForPage(notes, page, limit = 3) {
  const id = page && typeof page === "object" ? String(page.gateQuestionId || "").slice(0, 80) : "";
  return id ? citesForGate(notes, id, limit) : [];
}

module.exports = { citesForGate, citesForPage, blocksOf };
