/*
 * The question bank of a GATE notes subject: every worked example, practice
 * question and past GATE question its lessons hold, in lesson order, with one
 * search over all of them (GET /api/gate/notes/:subject/bank).
 *
 * Built once per loaded subject (the notes store is rebuilt when the content
 * changes, so this follows). Past questions carry only what the list needs;
 * the page loads each one through the usual question API when it is opened.
 */
const banks = new WeakMap();

/** Plain text of a notes AST (paragraphs, inline marks, maths source). */
function textOf(n) {
  if (n == null) return "";
  if (typeof n === "string") return n;
  if (Array.isArray(n)) return n.map(textOf).join(" ");
  if (typeof n === "object") {
    const own = typeof n.v === "string" ? n.v : "";
    return `${own} ${textOf(n.c)}`.trim();
  }
  return "";
}

/** Maths source made readable in plain text (previews only; the question itself is drawn with KaTeX). */
const SYM = { times: "×", le: "≤", leq: "≤", ge: "≥", geq: "≥", neq: "≠", ne: "≠", cdot: "·", ldots: "…", cdots: "…", dots: "…", infty: "∞", rightarrow: "→", to: "→", leftarrow: "←", oplus: "⊕", land: "∧", lor: "∨", lnot: "¬", neg: "¬", alpha: "α", beta: "β", lambda: "λ", mu: "μ", sum: "Σ", pm: "±",
  Sigma: "Σ", Gamma: "Γ", Delta: "Δ", delta: "δ", epsilon: "ε", varepsilon: "ε", pi: "π", cup: "∪", cap: "∩", in: "∈", notin: "∉", subseteq: "⊆", subset: "⊂", varnothing: "∅", emptyset: "∅", mid: "|", langle: "⟨", rangle: "⟩", Rightarrow: "⇒", iff: "⇔", Leftrightarrow: "⇔", sqcup: "⊔" };
/** Small raised and lowered signs that exist as characters. A power with any other sign stays as it is written. */
const small = (from, to) => { const map = Object.fromEntries([...from].map((c, i) => [c, [...to][i]])); return (m, braced, one) => { const s = [...(braced ?? one)]; return s.every((c) => map[c]) ? s.map((c) => map[c]).join("") : m; }; };
const RAISED = small("0123456789+-nikmjpR*", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿⁱᵏᵐʲᵖᴿ*");
const LOWERED = small("0123456789+-", "₀₁₂₃₄₅₆₇₈₉₊₋");
function plain(t) {
  // A table is its cells; the bars and the line under the head are only layout.
  if (/\|\s*:?-{3,}|\|\s*:-+:/.test(t)) t = t.replace(/\|(?:\s*:?-+:?\s*\|)+/g, " ").replace(/\|/g, " ");
  return t
    .replace(/\\[,;:! ]/g, " ")
    .replace(/\\([{}])/g, (m, b) => (b === "{" ? "\u0001" : "\u0002"))
    .replace(/\\([#%&_$])/g, "$1")
    .replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|textbf|texttt)\{([^}]*)\}/g, "$1")
    .replace(/\\(?:overline|bar)\{([^}]*)\}/g, "$1'")
    .replace(/\\([a-zA-Z]+)/g, (m, w) => SYM[w] ?? "")
    .replace(/\^(?:\{([^{}]*)\}|([^\s{}]))/g, RAISED)
    .replace(/_(?:\{([^{}]*)\}|(\d))/g, LOWERED)
    .replace(/[{}$]/g, "")
    .replace(/\u0001/g, "{")
    .replace(/\u0002/g, "}");
}

const clip = (s, n) => {
  const t = plain(textOf(s)).replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
};

/** The worked examples of a lesson, each with the id of the section (h2) it sits in. */
function examplesOf(body, out = [], at = { section: "" }) {
  for (const n of body || []) {
    if (!n || typeof n !== "object") continue;
    if (n.t === "h" && n.d === 2 && n.id) at.section = n.id;
    if (n.t === "block" && n.name === "example") out.push({ block: n, section: at.section });
    else if (Array.isArray(n.c)) examplesOf(n.c, out, at);
  }
  return out;
}

function build(s, findQuestion) {
  const items = [];
  const seenPyq = new Set();
  const lessons = [];
  let order = 0;
  for (const ch of s.tree.chapters) {
    for (const meta of ch.lessons) {
      const entry = s.lessons.get(meta.id);
      if (!entry) continue;
      const l = entry.lesson;
      lessons.push({ id: l.id, title: l.title, chapter: ch.n });
      const base = { lesson: l.id, lessonTitle: l.title, chapter: ch.n };
      for (const { block: ex, section } of examplesOf(l.body)) {
        const statement = ex.c?.find((c) => c.t === "p") ?? null;
        const text = textOf(ex.c);
        items.push({
          kind: "example",
          id: `${l.id}#${ex.id}`,
          ...base,
          title: ex.attrs?.title || "Worked example",
          level: ex.attrs?.level || null,
          preview: clip(textOf(statement), 220),
          block: ex,
          _tags: [l.id, section, ex.id],
          _order: order++,
          _hay: `${ex.id} ${ex.attrs?.title || ""} ${text} ${l.title}`.toLowerCase(),
        });
      }
      for (const [id, q] of Object.entries(entry.practice)) {
        items.push({
          kind: "practice",
          id,
          ...base,
          type: q.type,
          marks: q.marks,
          preview: clip(q.text, 220),
          question: q,
          _tags: [l.id, ...(q.blocks || [])],
          _order: order++,
          _hay: `${id} ${textOf(q.text)} ${(q.options || []).map((o) => textOf(o.t)).join(" ")} ${textOf(q.concept)} ${l.title}`.toLowerCase(),
        });
      }
      for (const link of l.pyqLinks || []) {
        if (seenPyq.has(link.id)) continue;
        seenPyq.add(link.id);
        const q = findQuestion ? findQuestion(link.id) : null;
        const text = q ? textOf(q.text ?? q.question) : "";
        items.push({
          kind: "pyq",
          id: link.id,
          ...base,
          type: link.type || q?.type || null,
          marks: link.marks || q?.marks || null,
          year: link.year || q?.year || null,
          preview: clip(text, 220),
          _tags: [l.id, ...(link.tests || [])],
          _order: order++,
          _hay: `${link.id} ${text} ${(q?.options || []).map((o) => textOf(typeof o === "string" ? o : o.t ?? o.text)).join(" ")} ${link.year || ""} ${l.title}`.toLowerCase(),
        });
      }
    }
  }
  index(items);
  return { items, lessons, byKey: new Map(items.map((it) => [`${it.kind}:${it.id}`, it])) };
}

/* ── Related questions ──
   Two items are related when they test the same ideas: the concept blocks a
   question names (practice "blocks", a PYQ's "tests"), the section a worked
   example sits in, the lesson; and when their words are alike (TF-IDF cosine
   over the text, so rare shared words like "Belady" count more than "process"). */
const STOP = new Set("the a an of to in is and or for on by with as at be it this that are from which what if then its was can will has have not no all any each one two following given".split(" "));
const tokens = (s) => s.match(/[a-z][a-z0-9]{2,}/g)?.filter((w) => !STOP.has(w)) ?? [];

function index(items) {
  const df = new Map();
  const tfs = items.map((it) => {
    const tf = new Map();
    for (const w of tokens(it._hay)) tf.set(w, (tf.get(w) || 0) + 1);
    for (const w of tf.keys()) df.set(w, (df.get(w) || 0) + 1);
    return tf;
  });
  const n = items.length;
  items.forEach((it, i) => {
    const v = new Map();
    let norm = 0;
    for (const [w, c] of tfs[i]) {
      const x = (1 + Math.log(c)) * Math.log(1 + n / df.get(w));
      v.set(w, x);
      norm += x * x;
    }
    norm = Math.sqrt(norm) || 1;
    for (const [w, x] of v) v.set(w, x / norm);
    it._vec = v;
    it._tagSet = new Set((it._tags || []).filter(Boolean));
  });
}

function cosine(a, b) {
  const [small, big] = a.size < b.size ? [a, b] : [b, a];
  let s = 0;
  for (const [w, x] of small) {
    const y = big.get(w);
    if (y) s += x * y;
  }
  return s;
}

function score(a, b) {
  let shared = 0;
  for (const t of a._tagSet) if (b._tagSet.has(t)) shared++;
  // The lesson alone is a weak tie; a shared concept block is a strong one.
  const concept = shared - (a.lesson === b.lesson ? 1 : 0);
  return cosine(a._vec, b._vec) + (a.lesson === b.lesson ? 0.15 : 0) + Math.min(2, concept) * 0.35;
}

/**
 * Items related to one (`kind`, `id`), mixed across kinds: the best of each
 * other kind first, then the best of its own, `limit` in all.
 */
function relatedTo(s, findQuestion, kind, id, limit = 8) {
  const b = bankFor(s, findQuestion);
  const me = b.byKey.get(`${kind}:${id}`);
  if (!me) return null;
  const ranked = b.items
    .filter((it) => it !== me)
    .map((it) => ({ it, s: score(me, it) }))
    .filter((x) => x.s > 0.12)
    .sort((x, y) => y.s - x.s);
  const out = [];
  const take = (k, n) => {
    for (const x of ranked) if (out.length < limit && n > 0 && x.it.kind === k && !out.includes(x.it)) (out.push(x.it), n--);
  };
  for (const k of ["pyq", "practice", "example"]) if (k !== kind) take(k, 3);
  take(kind, limit);
  for (const x of ranked) if (out.length < limit && !out.includes(x.it)) out.push(x.it);
  return out.map((it) => ({ kind: it.kind, id: it.id, lesson: it.lesson, lessonTitle: it.lessonTitle, title: it.title, type: it.type, year: it.year, marks: it.marks, preview: it.preview }));
}

function bankFor(s, findQuestion) {
  let b = banks.get(s);
  if (!b) {
    b = build(s, findQuestion);
    banks.set(s, b);
  }
  return b;
}

const KINDS = new Set(["example", "practice", "pyq"]);
const TYPES = new Set(["MCQ", "MSQ", "NAT"]);

/**
 * One page of the bank. `q`: every word must appear; `kind`, `lesson`, `type`
 * filter; `offset`/`limit` page. `counts` are per kind after the other filters.
 */
function queryBank(s, findQuestion, { q = "", kind = "", lesson = "", type = "", offset = 0, limit = 20 } = {}) {
  const { items, lessons } = bankFor(s, findQuestion);
  const words = String(q).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 12);
  const k = KINDS.has(kind) ? kind : "";
  const t = TYPES.has(type) ? type : "";
  const base = items.filter((it) => (!lesson || it.lesson === lesson) && (!t || it.type === t) && (!words.length || words.every((w) => it._hay.includes(w))));
  const counts = { example: 0, practice: 0, pyq: 0 };
  for (const it of base) counts[it.kind]++;
  const hits = k ? base.filter((it) => it.kind === k) : base;
  const from = Math.max(0, Number(offset) || 0);
  const size = Math.min(50, Math.max(1, Number(limit) || 20));
  const page = hits.slice(from, from + size).map(({ _hay, _order, _tags, _tagSet, _vec, ...rest }) => rest);
  const totals = { example: 0, practice: 0, pyq: 0 };
  for (const it of items) totals[it.kind]++;
  return { total: hits.length, counts, totals, lessons, items: page };
}

module.exports = { queryBank, relatedTo, bankFor, textOf };
