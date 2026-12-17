// What a shared link's card says (docs/redesign/06 A5): the page's real title, looked up from the
// content and the database by its address, never taken from the query string, so nobody can make
// the site draw their own words. Pages the public can't see (private mode, a part of the site map
// that isn't open to everyone, an unknown id) get the default card. A GATE question's card says
// which paper, question and marks it is and its subject, never the answer.
"use strict";

const path = require("path");

const DEFAULT = {
  kind: "default",
  id: "site",
  crumb: "",
  // The landing's headline and deck (docs/redesign/06 C2).
  title: "Computer science, drawn one line at a time.",
  description: "Animated lessons that explain every step, GATE past papers with checked solutions, and a judge for your code. Free, made in India.",
};

let treeCache = null;
function tree() {
  if (treeCache) return treeCache;
  try {
    treeCache = require(path.join(__dirname, "..", "..", "content", "courses", "_tree.json"));
  } catch {
    treeCache = { subjects: [] };
  }
  return treeCache;
}

function lessonByHref(href) {
  for (const s of tree().subjects || []) {
    for (const c of s.chapters || []) {
      for (const l of c.lessons || []) if (l.href === href) return { subject: s, chapter: c, lesson: l };
    }
  }
  return null;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const seg = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return null;
  }
};

/**
 * The card for a page address. deps: { get } (database). `query` is the parsed query string, used
 * only to pick a GATE question id, which is then looked up.
 */
async function cardFor(pathname, query = {}, { get } = {}) {
  const parts = String(pathname || "/").split("?")[0].split("/").filter(Boolean).map(seg);
  if (parts.some((p) => p == null)) return DEFAULT;
  const [a, b, c] = parts;

  if (a === "courses" && b && parts.length <= 4) {
    const subject = (tree().subjects || []).find((s) => s.id === b);
    if (!subject) return DEFAULT;
    if (parts.length === 2) {
      return {
        kind: "subject",
        id: subject.id,
        crumb: "Courses",
        title: subject.name,
        description: `${subject.name} on NexoraGuru: ${plural(subject.lessons || 0, "lesson", "lessons")}, animated step by step.`,
      };
    }
    if (c === "skill") return DEFAULT;
    // A written lesson is /courses/<subject>/<lesson>; a DSA lesson /courses/dsa/<topic>[/<page>].
    const hit = lessonByHref(`/courses/${b}/${c}`);
    if (!hit) return DEFAULT;
    return {
      kind: "lesson",
      id: `${b}/${c}`,
      crumb: `Courses / ${subject.short || subject.name} / ${hit.chapter.title}`,
      title: hit.lesson.title,
      description: `${hit.lesson.title}, a lesson in ${subject.name} on NexoraGuru.`,
    };
  }

  if (a === "gate" && b === "practice" && parts.length === 2) {
    const ids = String(query.ids || "").split(",").filter(Boolean);
    if (ids.length !== 1) return DEFAULT;
    const gate = require("../routes/gate");
    const bank = gate.loadGateBank();
    const q = bank.byId.get(ids[0]);
    if (!q) return DEFAULT;
    const exam = q.exam === "DA" ? "GATE DA" : "GATE CSE";
    const subj = bank.subjects?.[q.exam]?.[q.subject];
    const subject = subj?.name || "";
    const topic = (subj?.topics?.[q.topic] || "").split(" (")[0];
    const where = `${exam} ${q.year}${q.set ? ` set ${q.set}` : ""}`;
    const marks = q.marks ? ` · ${plural(q.marks, "mark", "marks")}` : "";
    return {
      kind: "gate-question",
      id: q.id,
      crumb: `${where} · Q${q.number}${marks}`,
      title: subject ? `${subject}${topic ? `: ${topic}` : ""}` : `A ${where} question`,
      description: `A past ${exam} question with a verified, step-by-step solution on NexoraGuru.`,
    };
  }

  if (a === "gate" && b === "cbt" && c && parts.length === 3) {
    const paper = require("../routes/gate").loadGateBank().papers.find((p) => p.id === c);
    if (!paper) return DEFAULT;
    const exam = paper.exam === "DA" ? "GATE DA" : "GATE CSE";
    return {
      kind: "gate-paper",
      id: paper.id,
      crumb: "GATE · Past papers",
      title: `${exam} ${paper.year}${paper.set ? `, set ${paper.set}` : ""}: the full paper`,
      description: `${plural(paper.count || 65, "question", "questions")} in the real exam's timer and layout, with verified solutions.`,
    };
  }

  if (a === "solve" && b && /^\d{1,10}$/.test(b) && parts.length === 2 && get) {
    const p = await get("SELECT id, platform, title, rating FROM problems WHERE id = ?", [Number(b)]).catch(() => null);
    if (!p) return DEFAULT;
    const judge = { codeforces: "Codeforces", codechef: "CodeChef", atcoder: "AtCoder", leetcode: "LeetCode", spoj: "SPOJ", projecteuler: "Project Euler" }[String(p.platform).toLowerCase()] || p.platform;
    return {
      kind: "problem",
      id: String(p.id),
      crumb: `Problems · ${judge}${p.rating ? ` · ${p.rating}` : ""}`,
      title: p.title,
      description: `Solve “${p.title}” on NexoraGuru, judged in 30+ languages.`,
    };
  }

  if ((a === "u" || a === "profile") && b && parts.length === 2 && get) {
    const { isHiddenMember } = require("../members/hidden");
    if (isHiddenMember(b)) return DEFAULT;
    const u = await get("SELECT username, display_name FROM users WHERE username = ? COLLATE NOCASE", [b]).catch(() => null);
    if (!u) return DEFAULT;
    return {
      kind: "profile",
      id: u.username,
      crumb: `@${u.username}`,
      title: u.display_name || u.username,
      description: `${u.display_name || u.username} learns computer science on NexoraGuru.`,
    };
  }

  if (a === "live" && b && parts.length === 2 && b !== "d") {
    // Never the room's name or who is in it.
    return { kind: "live", id: "room", crumb: "Live", title: "Join a live room on NexoraGuru", description: "Study together: video, a shared board and a code pad." };
  }

  return DEFAULT;
}

/** May the public see this page? Private mode and site-map parts not open to everyone say no. */
function publicPage(pathname, settings) {
  const { privateModeActive } = require("../authz/site-settings");
  if (privateModeActive(settings)) return false;
  const sitemap = require("../sitemap");
  const { blocked } = sitemap.viewerParts(settings, { owner: false, staff: false });
  return !blocked.some((p) => p.pages && new RegExp(p.pages).test(pathname));
}

module.exports = { cardFor, publicPage, DEFAULT };
