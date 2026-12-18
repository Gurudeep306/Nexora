// Saved: one list of every saved thing (docs/redesign/05 §12). Problems,
// GATE questions, lessons, posts and messages are each saved where they live;
// this reads every source separately (no statement touches two stores,
// docs/ops/DATA_SPLIT.md) and merges them in JS. A source that fails is
// reported in `failed` and the others still show.
//
//   GET /api/saved?kind=&q=&sort=recent|oldest|todo&cursor=
//   PUT /api/saved/remind  { kind, id, at }   a reminder in the Inbox at `at`
const express = require("express");
const { all, get, run } = require("../db");
const inbox = require("../inbox");

const KINDS = ["problem", "gate", "lesson", "post", "message"];
const PAGE = 50;
const clip = (s, n) => {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
// SQLite datetime('now') text is UTC without a zone.
const sqlTime = (s) => (s ? Date.parse(String(s).includes("T") ? s : `${String(s).replace(" ", "T")}Z`) || null : null);

/** Every source: (username) → items { kind, id, title, fact, link, savedAt, done }. */
const SOURCES = {
  async problem(u) {
    const rows = await all(
      `SELECT p.id, p.title, p.platform, p.rating, b.created_at, pr.status
         FROM bookmarks b JOIN problems p ON p.id = b.problem_id
         LEFT JOIN progress pr ON pr.problem_rowid = p.id
        WHERE b.username = ? ORDER BY b.created_at DESC LIMIT 1000`,
      [u],
    );
    return rows.map((r) => {
      const done = r.status === "solved";
      return {
        kind: "problem",
        id: String(r.id),
        title: r.title,
        fact: [r.platform, r.rating ? String(r.rating) : null, done ? "Solved" : "Unsolved"].filter(Boolean).join(" · "),
        link: `/solve/${r.id}`,
        savedAt: sqlTime(r.created_at),
        done,
      };
    });
  },

  async gate(u) {
    const rows = await all("SELECT question_id, attempts, correct, last_at FROM gate_qstate WHERE username = ? AND bookmarked = 1 LIMIT 2000", [u]);
    if (!rows.length) return [];
    const bank = require("./gate").loadGateBank();
    const out = [];
    for (const r of rows) {
      const q = bank.byId.get(r.question_id);
      if (!q) continue;
      const state = !r.attempts ? "Not tried" : r.correct ? "Right last time" : "Wrong last time";
      out.push({
        kind: "gate",
        id: q.id,
        title: `GATE ${q.year}${q.set ? ` set ${q.set}` : ""} · Q${q.number}`,
        fact: [bank.subjects?.[q.exam || "CSE"]?.[q.subject]?.name || q.subject, state].filter(Boolean).join(" · "),
        link: `/gate/practice?ids=${encodeURIComponent(q.id)}`,
        savedAt: r.last_at || null,
        done: !!(r.attempts && r.correct),
      });
    }
    return out;
  },

  async lesson(u) {
    const rows = await all(
      "SELECT subject, lesson, completed, scroll_pct, updated_at FROM gate_notes_progress WHERE username = ? AND bookmarked = 1 ORDER BY updated_at DESC LIMIT 1000",
      [u],
    );
    if (!rows.length) return [];
    const notes = require("./gate-notes").loadGateNotes();
    const out = [];
    for (const r of rows) {
      const s = notes.subjects.get(r.subject);
      const l = s && !s.card.hidden && s.lessons.get(r.lesson);
      if (!l) continue;
      out.push({
        kind: "lesson",
        id: `${r.subject}/${r.lesson}`,
        title: l.lesson?.title || r.lesson,
        fact: [s.card.title, r.completed ? "Done" : r.scroll_pct ? `${r.scroll_pct}% read` : "Not started"].join(" · "),
        link: `/courses/${encodeURIComponent(r.subject)}/${encodeURIComponent(r.lesson)}`,
        savedAt: r.updated_at || null,
        done: !!r.completed,
      });
    }
    return out;
  },

  async post(u) {
    const rows = await all(
      `SELECT p.id, p.body, p.username AS author, bm.created_at
         FROM social_bookmarks bm JOIN social_posts p ON p.id = bm.post_id
        WHERE bm.username = ? ORDER BY bm.created_at DESC LIMIT 1000`,
      [u],
    );
    return rows.map((r) => ({
      kind: "post",
      id: String(r.id),
      title: clip(r.body, 90) || "A post",
      fact: `@${r.author}`,
      link: `/social/post/${r.id}`,
      savedAt: r.created_at || null,
      done: null,
    }));
  },

  async message(u) {
    await require("../chat").init();
    const rows = await all(
      `SELECT cm.id, cm.body, cm.username AS author, cm.conversation_id, s.saved_at
         FROM chat_saved s JOIN chat_messages cm ON cm.id = s.message_id
         JOIN chat_members m ON m.conversation_id = cm.conversation_id AND m.username = s.username
        WHERE s.username = ? AND cm.deleted = 0 ORDER BY s.saved_at DESC LIMIT 1000`,
      [u],
    );
    return rows.map((r) => ({
      kind: "message",
      id: String(r.id),
      title: clip(r.body, 90) || "A message",
      fact: `From @${r.author}`,
      link: `/social?tab=messages&c=${r.conversation_id}`,
      savedAt: Date.parse(r.saved_at) || null,
      done: null,
    }));
  },
};

/** Read every source on its own; a failing one is named in `failed`. */
async function collect(username, sources = SOURCES) {
  const failed = [];
  const lists = await Promise.all(
    Object.entries(sources).map(async ([kind, read]) => {
      try {
        return await read(username);
      } catch (e) {
        console.warn(`[saved] ${kind}:`, e.message);
        failed.push(kind);
        return [];
      }
    }),
  );
  return { items: lists.flat(), failed: failed.sort() };
}

const SORTS = {
  recent: (a, b) => (b.savedAt || 0) - (a.savedAt || 0),
  oldest: (a, b) => (a.savedAt || Infinity) - (b.savedAt || Infinity),
  // Not done first (things with no "done", like posts, after), then most recent.
  todo: (a, b) => rank(a) - rank(b) || (b.savedAt || 0) - (a.savedAt || 0),
};
const rank = (x) => (x.done === false ? 0 : x.done === null ? 1 : 2);

/** Filter, sort, count per kind and page a merged list. */
function view(items, { kind = "", q = "", sort = "recent", cursor = 0 } = {}) {
  const needle = String(q || "").trim().toLowerCase();
  const found = needle ? items.filter((x) => `${x.title} ${x.fact}`.toLowerCase().includes(needle)) : items;
  const counts = { all: found.length };
  for (const k of KINDS) counts[k] = found.filter((x) => x.kind === k).length;
  const list = (KINDS.includes(kind) ? found.filter((x) => x.kind === kind) : found).slice().sort(SORTS[sort] || SORTS.recent);
  const from = Math.max(0, Number.parseInt(cursor, 10) || 0);
  const page = list.slice(from, from + PAGE);
  return { items: page, counts, next: from + PAGE < list.length ? from + PAGE : null };
}

function createSavedRouter() {
  const router = express.Router();
  const me = (req) => req.session?.user?.username || null;
  const auth = (req, res, next) => (me(req) ? next() : res.status(401).json({ ok: false, error: "Please sign in first" }));

  router.get("/api/saved", auth, async (req, res) => {
    try {
      const { items, failed } = await collect(me(req));
      res.json({ ok: true, ...view(items, req.query), failed });
    } catch (e) {
      console.error("[saved]", e);
      res.status(500).json({ ok: false, error: "Could not load your saved things" });
    }
  });

  router.put("/api/saved/remind", auth, async (req, res) => {
    const u = me(req);
    const { kind, id, at } = req.body || {};
    try {
      if (!KINDS.includes(kind)) return res.status(400).json({ ok: false, error: `kind must be one of ${KINDS.join(", ")}` });
      const until = inbox.snoozeTime(at);
      const item = (await SOURCES[kind](u)).find((x) => x.id === String(id));
      if (!item) return res.status(404).json({ ok: false, error: "That isn't in your saved list" });
      // One reminder per thing: a new time replaces the old one.
      const ref = JSON.stringify({ link: item.link, title: clip(item.title, 140) });
      await run("DELETE FROM social_notifications WHERE username = ? AND actor = ? AND type = 'reminder' AND ref = ? AND snoozed_until IS NOT NULL", [u, u, ref]);
      // Hidden (snoozed) until its time; then the Inbox brings it back unread.
      const r = await run(
        "INSERT INTO social_notifications(username, actor, type, post_id, comment_id, created_at, ref, snoozed_until, read_at) VALUES(?,?,?,?,?,?,?,?,?)",
        [u, u, "reminder", null, null, Date.now(), ref, until, Date.now()],
      );
      res.json({ ok: true, id: r?.lastID ?? null, at: until });
    } catch (e) {
      if (e instanceof inbox.InboxInput) return res.status(400).json({ ok: false, error: e.message });
      console.error("[saved] remind", e);
      res.status(500).json({ ok: false, error: "Could not set the reminder" });
    }
  });

  return router;
}

module.exports = { createSavedRouter, collect, view, SOURCES, KINDS };
