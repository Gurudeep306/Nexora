const express = require("express");
const fs = require("fs");
const path = require("path");
const { annotateFigure } = require("../gate/figures");
const { evaluatePaper } = require("../gate/paper-eval");
const { me } = require("../context");
const { recordAttempts } = require("../gate/attempts");
const { rightShareMap } = require("../gate/community");

/*
 * GATE CSE / IT / DA past-year questions.
 *
 * Every paper in GATE_PYQ was transcribed question by question into
 * src/gate/questions.json (text, options, figures, subject, topic, answer).
 * This router serves the bank: a filtered, searchable list and one question
 * at a time. Everything is held in memory — the file is a few megabytes and
 * never changes at run time.
 *
 * Worked solutions are NOT part of the list / detail / paper payloads. They
 * live in per-paper files src/gate/solutions/<paperId>.json (format v2, see
 * docs/gate/SOLUTION_AUTHORING.md) and are served one at a time by
 * GET /api/gate/questions/:id/solution, falling back to the legacy markdown
 * string in questions.json until a paper has been migrated.
 *
 * Mock questions (written by us, not from a past paper) live apart, one file
 * per mock: src/gate/mocks/<paperId>.json = { paper, questions, solutions }.
 * They are in `mockQuestions` / `mockPapers` and reachable through `byId`, but
 * never in `questions` / `papers`, so every past-question list, count and the
 * daily question stay past papers only.
 */

const FILE = path.join(__dirname, "..", "gate", "questions.json");
const SOL_DIR = path.join(__dirname, "..", "gate", "solutions");

const mocksDir = () => process.env.GATE_MOCKS_DIR || path.join(__dirname, "..", "gate", "mocks");
const MOCK_ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

let bank = null;
let lastMtime = "";

/** A question as the bank keeps it. */
const prepare = (q) => ({
  ...q,
  // Official figure first; draft SVG redraws are flagged (src/gate/figures.js).
  figures: (q.figures || []).map(annotateFigure),
  // One lower-cased haystack per question so search is a single scan.
  _hay: [
    q.text,
    q.id,
    q.number,
    ...(q.options || []).map((o) => o.t),
    ...(q.tags || []),
    ...(q.figures || []).map((f) => f.alt),
  ]
    .join(" \u0000 ")
    .toLowerCase(),
});

/** Every mock file, without its solutions (loadSolutions reads those when asked). */
function readMocks() {
  const dir = mocksDir();
  const out = { mockPapers: [], mockQuestions: [] };
  let files = [];
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  } catch (_) {
    return out; // no mocks yet
  }
  for (const f of files) {
    const id = f.slice(0, -5);
    try {
      const { paper, questions } = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      if (!MOCK_ID_RE.test(id) || paper?.id !== id || !Array.isArray(questions)) throw new Error("paper.id must equal the file name, with a questions list");
      out.mockPapers.push({ ...paper, count: questions.length, mock: true });
      for (const q of questions) out.mockQuestions.push(prepare({ set: null, group: null, ...q, paper: id, mock: true }));
    } catch (err) {
      console.error(`[gate] cannot read mock ${f}: ${err.message}`);
    }
  }
  return out;
}

const mtimeOf = (p) => {
  try {
    return fs.statSync(p).mtimeMs;
  } catch (_) {
    return 0;
  }
};

function load() {
  const fileTime = mtimeOf(FILE);
  if (bank && fileTime === 0) return bank;
  const mtime = `${fileTime}:${mtimeOf(mocksDir())}`;
  if (bank && mtime === lastMtime) return bank;
  lastMtime = mtime;
  const raw = JSON.parse(fs.readFileSync(FILE, "utf8"));
  const questions = (Array.isArray(raw) ? raw : (raw.questions || [])).map(prepare);
  const baseObj = Array.isArray(raw) ? { version: 1, generated: "2026-10-05", papers: [], subjects: { CSE: {}, DA: {} } } : raw;
  const mocks = readMocks();
  // Past questions last: a mock can never take a past question's id.
  bank = { ...baseObj, questions, ...mocks, byId: new Map([...mocks.mockQuestions, ...questions].map((q) => [q.id, q])) };
  return bank;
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

/** A paper anyone can sit whole: a past paper, or a mock we wrote. */
function findPaper(b, paperId) {
  const mock = b.mockPapers.find((p) => p.id === paperId);
  const paper = mock || b.papers.find((p) => p.id === paperId);
  if (!paper) return null;
  const questions = sortPaperQuestions((mock ? b.mockQuestions : b.questions).filter((x) => x.paper === paperId));
  const title = mock ? mock.title : `GATE ${paper.exam} ${paper.year}${paper.set ? ` Set ${paper.set}` : ""}`;
  return { paper, questions, title };
}

/** Public shape of a question: no search haystack, no legacy solution blob. */
function strip(q) {
  const { _hay, solution, ...rest } = q;
  return rest;
}

/** CBT mock exam: nothing that gives the answer away before submission. */
function stripForExam(q) {
  const { _hay, solution, answer, answerSource, confidence, reviewNote, needsReview, tags, basis, ...rest } = q;
  return rest;
}

/* Per-paper v2 solution files, loaded on first use and reloaded on change. */
const solutionFiles = new Map();
const MAX_SOLUTION_FILES = 80;
function loadSolutions(paperId) {
  const mock = load().mockPapers.some((p) => p.id === paperId);
  if (!mock && !/^[a-z]+-\d{4}(-\d)?$/.test(String(paperId || ""))) return null;
  const file = path.join(mock ? mocksDir() : SOL_DIR, `${paperId}.json`);
  let mtime = 0;
  try {
    mtime = fs.statSync(file).mtimeMs;
  } catch (_) {
    solutionFiles.delete(paperId);
    return null;
  }
  const hit = solutionFiles.get(paperId);
  if (hit && hit.mtime === mtime) return hit.solutions;
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    const solutions = data && (mock || data.version === 2) && data.solutions ? data.solutions : {};
    solutionFiles.set(paperId, { mtime, solutions });
    // About 100 mocks at 300 KB each: keep the papers asked for lately.
    if (solutionFiles.size > MAX_SOLUTION_FILES) solutionFiles.delete(solutionFiles.keys().next().value);
    return solutions;
  } catch (err) {
    console.error(`[gate] cannot read ${file}: ${err.message}`);
    return null;
  }
}

/** { format: 'v2', solution } | { format: 'legacy', legacy } | { format: 'none' } — null for an unknown id. */
function getGateSolution(id) {
  const q = load().byId.get(String(id));
  if (!q) return null;
  const v2 = loadSolutions(q.paper);
  if (v2 && v2[q.id]) return { format: "v2", solution: v2[q.id] };
  if (q.solution && String(q.solution).trim()) return { format: "legacy", legacy: String(q.solution) };
  return { format: "none" };
}

/** Plain-text rendering of a solution (for the AI assistant). */
function solutionText(entry) {
  if (!entry) return "";
  if (entry.format === "legacy") return entry.legacy;
  if (entry.format !== "v2") return "";
  const s = entry.solution;
  const parts = [`Approach: ${s.approach}`];
  if (s.given) parts.push(`Given: ${s.given}`);
  s.steps.forEach((st, i) => parts.push(`Step ${i + 1} — ${st.title}\n${st.body}`));
  parts.push(`Answer: ${s.answer.value}${s.answer.matchesKey ? "" : ` (note: ${s.answer.keyNote || "differs from the stored key"})`}`);
  for (const o of s.optionAnalysis || []) parts.push(`(${o.option}) ${o.correct ? "correct" : "wrong"}: ${o.reason}`);
  if (s.shortcut) parts.push(`Shortcut: ${s.shortcut}`);
  for (const p of s.pitfalls || []) parts.push(`Pitfall: ${p}`);
  return parts.join("\n\n");
}

const asList = (v) =>
  String(v || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

function sortPaperQuestions(questions) {
  return questions.slice().sort((a, c) => {
    const aSec = a.section === "ga" ? 0 : 1;
    const cSec = c.section === "ga" ? 0 : 1;
    if (aSec !== cSec) return aSec - cSec;
    return (
      Number(a.number) - Number(c.number) ||
      String(a.number).localeCompare(String(c.number), undefined, { numeric: true }) ||
      (a.id < c.id ? -1 : 1)
    );
  });
}

/* Lookups for the AI agent's tools (src/ai/tools.js). */
function findGateQuestion(id) {
  const q = load().byId.get(String(id));
  if (!q) return null;
  return { ...strip(q), solution: solutionText(getGateSolution(q.id)) };
}

function searchGateQuestions({ q = "", subject = "", year = "", limit = 10 } = {}) {
  const words = terms(String(q));
  const subj = String(subject || "").toLowerCase();
  const yr = Number(year) || 0;
  const max = Math.min(Math.max(Number(limit) || 10, 1), 20);
  const out = [];
  for (const x of load().questions) {
    if (subj && String(x.subject || "").toLowerCase() !== subj) continue;
    if (yr && x.year !== yr) continue;
    if (words.length && !words.every((w) => x._hay.includes(w))) continue;
    out.push(x);
    if (out.length >= max) break;
  }
  return out.map(strip);
}

function createGateRouter() {
  const router = express.Router();

  /* Papers, subjects and counts — everything the filter UI needs. */
  router.get("/api/gate/meta", (req, res) => {
    const b = load();
    const bySubject = {};
    const byYear = {};
    const byType = {};
    const byExam = {};

    // Clone subjects so we can dynamically register any missing topics
    const subjects = JSON.parse(JSON.stringify(b.subjects || { CSE: {}, DA: {} }));

    for (const q of b.questions) {
      if (!q || !q.subject) continue;
      const key = `${q.exam === "DA" ? "DA" : "CSE"}:${q.subject}`;
      bySubject[key] = (bySubject[key] || 0) + 1;
      byYear[q.year] = (byYear[q.year] || 0) + 1;
      byType[q.type] = (byType[q.type] || 0) + 1;
      byExam[q.exam] = (byExam[q.exam] || 0) + 1;

      // Ensure every subject and topic present on any question is registered in meta
      const stream = q.exam === "DA" ? "DA" : "CSE";
      if (!subjects[stream]) subjects[stream] = {};
      if (!subjects[stream][q.subject]) {
        subjects[stream][q.subject] = {
          name: q.subject.toUpperCase(),
          topics: {},
        };
      }
      if (q.topic && !subjects[stream][q.subject].topics[q.topic]) {
        subjects[stream][q.subject].topics[q.topic] = q.topic
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
      }
    }

    // What the test builder can draw on, per exam: past questions with an
    // answer plus our mocks, by "subject" and by "subject/topic".
    const forTests = { CSE: {}, DA: {} };
    for (const q of [...b.questions, ...b.mockQuestions]) {
      if (q.type === "DESC" || q.answer === null || q.answer === undefined) continue;
      const n = forTests[q.exam === "DA" ? "DA" : "CSE"];
      n[q.subject] = (n[q.subject] || 0) + 1;
      if (q.topic) n[`${q.subject}/${q.topic}`] = (n[`${q.subject}/${q.topic}`] || 0) + 1;
    }

    res.json({
      ok: true,
      generated: b.generated,
      total: b.questions.length,
      papers: b.papers,
      // Whole mocks we wrote (GATE → Tests → Predicted mocks), kept apart from past papers.
      mocks: b.mockPapers.map(({ id, exam, year, title, kind, number, count }) => ({ id, exam, year, title, kind, number, count })),
      subjects,
      counts: { bySubject, byYear, byType, byExam, forTests },
    });
  });

  /* The searchable, filterable list. */
  const listQuestions = async (req, res) => {
    const b = load();
    const {
      q = "",
      exam = "",
      year = "",
      minYear = "",
      maxYear = "",
      paper = "",
      subject = "",
      topic = "",
      type = "",
      section = "",
      marks = "",
      answered = "",
      hasFigure = "",
      ids = "",
      sort = "year-desc",
    } = req.query;

    const exams = asList(exam);
    const years = asList(year).map(Number);
    const papersF = asList(paper);
    const subjects = asList(subject);
    const topics = asList(topic);
    const types = asList(type);
    const sections = asList(section);
    const marksF = asList(marks).map(Number);
    const words = terms(String(q));
    // An explicit id list (e.g. the student's bookmarks), capped.
    const idSet = ids ? new Set(asList(ids).slice(0, 500)) : null;

    // Asked for by id (a test's questions, bookmarks): mock questions too.
    let rows = (idSet ? [...b.questions, ...b.mockQuestions] : b.questions).filter((x) => {
      if (idSet && !idSet.has(x.id)) return false;
      if (exams.length && !exams.includes(x.exam)) return false;
      if (years.length && !years.includes(x.year)) return false;
      if (minYear && x.year < Number(minYear)) return false;
      if (maxYear && x.year > Number(maxYear)) return false;
      if (papersF.length && !papersF.includes(x.paper)) return false;
      if (subjects.length && !subjects.includes(x.subject)) return false;
      if (topics.length && !topics.includes(`${x.subject}/${x.topic}`) && !topics.includes(x.topic)) return false;
      if (types.length && !types.includes(x.type)) return false;
      if (sections.length) {
        const ga = x.section === "ga";
        if (!sections.some((s) => (s === "ga" ? ga : !ga))) return false;
      }
      if (marksF.length && !marksF.includes(Number(x.marks))) return false;
      if (answered === "yes" && (x.answer === null || x.answer === undefined)) return false;
      if (answered === "no" && x.answer !== null && x.answer !== undefined) return false;
      if ((hasFigure === "yes" || hasFigure === "true" || hasFigure === true) && (!x.figures || x.figures.length === 0)) return false;
      if ((hasFigure === "no" || hasFigure === "false" || hasFigure === false) && x.figures && x.figures.length > 0) return false;
      if (words.length && !words.every((w) => x._hay.includes(w))) return false;
      return true;
    });

    const dir = sort.endsWith("-asc") ? 1 : -1;
    const key = sort.split("-")[0];
    rows = rows.slice().sort((a, c) => {
      if (key === "year") {
        if (a.year !== c.year) return (a.year - c.year) * dir;
        if (a.paper !== c.paper) return a.paper < c.paper ? -1 : 1;
      } else if (key === "subject") {
        if (a.subject !== c.subject) return (a.subject < c.subject ? -1 : 1) * dir;
      } else if (key === "marks") {
        const am = a.marks || 0;
        const cm = c.marks || 0;
        if (am !== cm) return (am - cm) * dir;
      }
      // If questions belong to the same paper, General Aptitude questions (GA 1..10) strictly precede subject questions (1..55)
      if (a.paper === c.paper) {
        const aSec = a.section === "ga" ? 0 : 1;
        const cSec = c.section === "ga" ? 0 : 1;
        if (aSec !== cSec) return aSec - cSec;
      }
      return (
        Number(a.number) - Number(c.number) ||
        String(a.number).localeCompare(String(c.number), undefined, { numeric: true }) ||
        (a.id < c.id ? -1 : 1)
      );
    });

    const limit = Math.min(Number(req.query.limit) || 25, 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);

    // Per-exam, subject, year, type, marks, figures, and topic facets for the current result set
    const facets = { exam: {}, subject: {}, year: {}, type: {}, marks: {}, hasFigure: { yes: 0, no: 0 }, paper: {}, topic: {} };
    for (const x of rows) {
      facets.exam[x.exam] = (facets.exam[x.exam] || 0) + 1;
      facets.subject[x.subject] = (facets.subject[x.subject] || 0) + 1;
      facets.year[x.year] = (facets.year[x.year] || 0) + 1;
      facets.type[x.type] = (facets.type[x.type] || 0) + 1;
      facets.marks[String(x.marks)] = (facets.marks[String(x.marks)] || 0) + 1;
      if (x.figures && x.figures.length > 0) {
        facets.hasFigure.yes += 1;
      } else {
        facets.hasFigure.no += 1;
      }
      if (x.paper) facets.paper[x.paper] = (facets.paper[x.paper] || 0) + 1;
      if (x.topic) {
        const topKey = `${x.subject}/${x.topic}`;
        facets.topic[topKey] = (facets.topic[topKey] || 0) + 1;
        facets.topic[x.topic] = (facets.topic[x.topic] || 0) + 1;
      }
    }

    // Share of members right on their first answer (04 §3.2): null until 20
    // members have answered; the numbers are cached for an hour.
    let shares = null;
    try {
      shares = await rightShareMap();
    } catch (err) {
      console.error(`[gate] right share: ${err.message}`);
    }
    res.json({
      ok: true,
      total: rows.length,
      offset,
      limit,
      facets,
      questions: rows.slice(offset, offset + limit).map((x) => ({ ...strip(x), rightShare: shares?.get(x.id) ?? null })),
    });
  };
  router.get("/api/gate/questions", (req, res, next) => listQuestions(req, res).catch(next));

  /* One question, plus its neighbours in the same paper. */
  router.get("/api/gate/questions/:id", (req, res) => {
    const b = load();
    const q = b.byId.get(req.params.id);
    if (!q) return res.status(404).json({ ok: false, error: "Unknown question" });
    const samePaper = sortPaperQuestions((q.mock ? b.mockQuestions : b.questions).filter((x) => x.paper === q.paper));
    const i = samePaper.findIndex((x) => x.id === q.id);
    const group = q.group ? samePaper.filter((x) => x.group === q.group) : [];
    res.json({
      ok: true,
      question: strip(q),
      prev: i > 0 ? strip(samePaper[i - 1]) : null,
      next: i < samePaper.length - 1 ? strip(samePaper[i + 1]) : null,
      group: group.map(strip),
    });
  });

  /* The worked solution for one question (v2 when the paper is migrated). */
  router.get("/api/gate/questions/:id/solution", (req, res) => {
    const entry = getGateSolution(req.params.id);
    if (!entry) return res.status(404).json({ ok: false, error: "Unknown question" });
    res.json({ ok: true, id: req.params.id, ...entry });
  });

  /* Full paper for CBT Examination Mode — answers and solutions are withheld
     until /api/gate/evaluate returns them after submission. */
  router.get("/api/gate/paper/:paperId", (req, res) => {
    const b = load();
    const found = findPaper(b, req.params.paperId);
    if (!found) return res.status(404).json({ ok: false, error: "Paper not found" });

    const { paper, questions } = found;

    const gaQuestions = questions.filter((q) => q.section === "ga");
    const subQuestions = questions.filter((q) => q.section !== "ga");

    const sections = [
      {
        id: "ga",
        title: "General Aptitude",
        count: gaQuestions.length,
        marks: gaQuestions.reduce((acc, q) => acc + (q.marks || 1), 0),
      },
      {
        id: "subject",
        title: paper.exam === "DA" ? "Data Science & AI" : "Computer Science & IT",
        count: subQuestions.length,
        marks: subQuestions.reduce((acc, q) => acc + (q.marks || 1), 0),
      },
    ];

    const totalMarks = questions.reduce((acc, q) => acc + (q.marks || 1), 0);

    res.json({
      ok: true,
      paper,
      sections,
      totalQuestions: questions.length,
      totalMarks,
      durationMinutes: 180,
      questions: questions.map(stripForExam),
    });
  });

  /* Official GATE Examination Evaluator */
  router.post("/api/gate/evaluate", async (req, res) => {
    const b = load();
    const { paperId, responses = {}, timeSpent = {} } = req.body || {};
    const found = findPaper(b, paperId);
    if (!found) return res.status(404).json({ ok: false, error: "Paper not found" });

    const { paper, questions } = found;
    const { summary, graded } = evaluatePaper(questions, responses, timeSpent);
    const { totalScore } = summary;

    // Rank and Percentile calculation
    let predictedAir = "15000+";
    let percentile = 70.0;
    if (totalScore >= 80) {
      predictedAir = "1 – 30 (Top Tier)";
      percentile = 99.99;
    } else if (totalScore >= 70) {
      predictedAir = "31 – 150 (IISc / Top IITs)";
      percentile = 99.8;
    } else if (totalScore >= 60) {
      predictedAir = "151 – 500 (Old IITs)";
      percentile = 99.3;
    } else if (totalScore >= 50) {
      predictedAir = "501 – 1500 (Top NITs / Newer IITs)";
      percentile = 98.0;
    } else if (totalScore >= 40) {
      predictedAir = "1501 – 4000";
      percentile = 95.0;
    } else if (totalScore >= 30) {
      predictedAir = "4001 – 9000";
      percentile = 89.0;
    } else if (totalScore >= 25) {
      predictedAir = "9001 – 15000 (Qualified)";
      percentile = 78.0;
    } else {
      predictedAir = "Below Cutoff (< 25 marks)";
      percentile = Math.max(10, Math.round((totalScore / 25) * 65));
    }

    // Signed in: the mock counts as practice (history, review queue, streak).
    const username = me();
    if (username && graded.length) {
      try {
        await recordAttempts(username, graded.map((x) => ({ ...x, mode: "cbt" })));
      } catch (err) {
        console.error(`[gate] could not record CBT attempts: ${err.message}`);
      }
    }

    res.json({
      ok: true,
      paperId,
      paperTitle: `GATE ${paper.exam} ${paper.year}${paper.set ? ` Set ${paper.set}` : ""}`,
      ...summary,
      predictedAir,
      percentile,
    });
  });

  /* AI Attempt Diagnostic Analyzer */
  router.post("/api/gate/ai-analysis", (req, res) => {
    const { evalResult, attemptHistory = {} } = req.body || {};
    if (!evalResult) return res.status(400).json({ ok: false, error: "Evaluation data required" });

    const { totalScore, maxMarks, accuracy, negativeMarks, attemptedCount, subjectStats, sectionStats } = evalResult;

    // Diagnose cognitive patterns
    const negativeRatio = totalScore > 0 ? Number(((negativeMarks / (totalScore + negativeMarks)) * 100).toFixed(1)) : 0;
    let negativeRisk = "Safe & Disciplined";
    if (negativeMarks >= 6) negativeRisk = "High Risk (Aggressive Guessing)";
    else if (negativeMarks >= 3) negativeRisk = "Moderate Risk (Occasional Gamble)";

    // Identify strong vs weak subjects
    const strengths = [];
    const vulnerabilities = [];
    for (const [subj, data] of Object.entries(subjectStats || {})) {
      if (data.max >= 4) {
        if (data.accuracy >= 70 && data.score >= data.max * 0.6) {
          strengths.push({ subject: subj, score: data.score, max: data.max, accuracy: data.accuracy });
        } else if (data.accuracy < 50 || data.score <= data.max * 0.3) {
          vulnerabilities.push({ subject: subj, score: data.score, max: data.max, accuracy: data.accuracy });
        }
      }
    }

    strengths.sort((a, b) => b.accuracy - a.accuracy);
    vulnerabilities.sort((a, b) => a.accuracy - b.accuracy);

    // Speed vs accuracy profiling
    let speedAccuracyProfile = "Balanced Test-Taker";
    if (accuracy >= 80 && attemptedCount >= 45) {
      speedAccuracyProfile = "High Mastery & High Velocity (Elite Ranker Track)";
    } else if (accuracy >= 80 && attemptedCount < 40) {
      speedAccuracyProfile = "High Precision, Low Volume (Too Cautious, missed easy scoring opportunities)";
    } else if (accuracy < 60 && attemptedCount >= 50) {
      speedAccuracyProfile = "Rushed Attempt with Excessive Friction (Over-attempting without validation)";
    } else if (accuracy < 60 && attemptedCount < 40) {
      speedAccuracyProfile = "Foundational Knowledge Gaps (Requires conceptual strengthening)";
    }

    // Actionable 3-point prescription
    const recommendations = [];
    if (vulnerabilities.length > 0) {
      const topWeak = vulnerabilities.slice(0, 2).map((v) => v.subject.toUpperCase()).join(" and ");
      recommendations.push(`Intensive Targeted Revision: Focus on ${topWeak} where low accuracy incurred point penalties.`);
    }
    if (negativeMarks >= 4) {
      recommendations.push(`Cut Down Flawed MCQ Guesses: You surrendered ${negativeMarks} marks to negative marking. Restrict 50-50 elimination gambles.`);
    } else {
      recommendations.push(`Maximize NAT & MSQ Boldness: Numerical (NAT) and Multiple-Select (MSQ) questions have 0 negative marks; always attempt high-confidence calculations.`);
    }
    if (sectionStats?.ga?.score < 11) {
      recommendations.push(`General Aptitude Boost: GA yields 15 relatively high-yield marks with moderate effort. Practicing 15 mins daily can recover 4–6 additional marks.`);
    } else {
      recommendations.push(`Maintain GA Pacing: Keep your General Aptitude completion time strictly under 18–20 minutes to preserve deep problem-solving time for 2-mark CS problems.`);
    }

    res.json({
      ok: true,
      analysis: {
        speedAccuracyProfile,
        negativeRisk,
        negativePenaltyRatio: `${negativeRatio}%`,
        strengths,
        vulnerabilities,
        recommendations,
        executiveSummary: `Scored ${totalScore}/${maxMarks} with ${accuracy}% accuracy. Negative penalty was ${negativeMarks} marks. ${strengths.length} subject strength areas identified.`,
      },
    });
  });

  return router;
}

module.exports = { createGateRouter, loadGateBank: load, findPaper, sortPaperQuestions, strip, stripForExam, findGateQuestion, searchGateQuestions, getGateSolution, solutionText };
