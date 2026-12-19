/*
  Nexora Engineering's server API (docs/engineering/CONTRACTS.md C7). P46
  added the labs and "Go deeper"; P08 adds progress, predictions, checks,
  the AI check, drills, completion, placement and the learner's own data
  (P09 adds Ask).

    GET    /api/engineering/progress                 → { lessons, placement }
    POST   /api/engineering/lessons/:id/predictions  { step, option } → { ok }
    POST   /api/engineering/lessons/:id/check        { answers } → { correct, reasons }
    POST   /api/engineering/lessons/:id/ai-check     { step, answer } → { ok, correct }
    POST   /api/engineering/lessons/:id/drill        { drill, answer } → { ok }
    POST   /api/engineering/lessons/:id/complete     → { ok } | 409 { missing }
    POST   /api/engineering/placement/:module        { answers } → { passed, correct, total, reasons }
    GET    /api/engineering/me/export                → all my learning data
    DELETE /api/engineering/me                       → { ok }
    POST   /api/engineering/me/join                  a visitor's device progress → { joined } (graded again, once)
    POST   /api/engineering/labs/:module/submit      { files } → 202 { state: "queued" }
    GET    /api/engineering/labs/:module/result      → { state, score?, report? }
    POST   /api/engineering/lessons/:id/deeper       { problem, answer } → { correct }
    GET    /api/engineering/repo?url=<github address> → a public repository's gzip tarball, streamed, never stored (P11, R24)
    POST   /api/engineering/errors                   a failure on a device (anonymous) → 204
    GET    /api/engineering/studio/check/:source/:id → { findings }          (staff)
    GET    /api/engineering/studio/health            → { report, errors }    (staff)
    POST   /api/engineering/studio/health            { report } with the health job's token → { ok }

  Grading and "what is still missing" come from one file the page uses too
  (client/src/engineering/lesson/rules.ts), so the on-device mode (RISKS.md
  R15) and the server always agree. Predictions and AI checks are recorded
  once per step: the first answer stands.

  Labs are judged here, never in the browser (src/engineering/judge.js,
  RISKS.md R46). Go deeper answers are practice: checked with the same
  function the page uses (client/src/engineering/lesson/deeper.ts), recorded
  in eng_deeper, and never read by the Proof page or readiness.
  Signed-in members only, except the device error report (anonymous; P10)
  and the studio (staff) and the health job (its token).
*/
'use strict';

const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const { run, get, all, runBatch } = require('../db');
const { requireAuthenticatedUser, getSessionUser } = require('../middleware/auth');
const { createJudge } = require('../engineering/judge');
const ask = require('../engineering/ask');
const repo = require('../engineering/repo');
const rig = require('../engineering/rig');

const ROOT = path.join(__dirname, '..', '..');
const MAX_ANSWER_BYTES = 20 * 1024;

/** Per-learner rate limit (in memory, like the GATE routers). */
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
    if (++h.n > max) return res.status(429).json({ error: 'eng.ui.slow-down' });
    next();
  };
}

/** Every lesson under the content folder, by id: <module>/<lesson>/lesson.json. */
function lessonIndex(contentDir) {
  const out = new Map();
  if (!fs.existsSync(contentDir)) return out;
  for (const m of fs.readdirSync(contentDir)) {
    if (!/^[0-9]{2}-/.test(m)) continue;
    const mdir = path.join(contentDir, m);
    if (!fs.statSync(mdir).isDirectory()) continue;
    for (const l of fs.readdirSync(mdir)) {
      const file = path.join(mdir, l, 'lesson.json');
      if (!fs.existsSync(file)) continue;
      try {
        const lesson = JSON.parse(fs.readFileSync(file, 'utf8'));
        out.set(lesson.id, { lesson, dir: path.join(mdir, l) });
      } catch {
        // a broken lesson fails npm run engineering:check; it is skipped here
      }
    }
  }
  return out;
}

/** Every module's placement check, by module: <module>/placement/placement.json (CONTRACTS.md C6). */
function placementIndex(contentDir) {
  const out = new Map();
  if (!fs.existsSync(contentDir)) return out;
  for (const m of fs.readdirSync(contentDir)) {
    const file = path.join(contentDir, m, 'placement', 'placement.json');
    if (!/^[0-9]{2}-/.test(m) || !fs.existsSync(file)) continue;
    try {
      const placement = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (placement.module === m) out.set(m, placement);
    } catch {
      // a broken placement check fails npm run engineering:check; it is skipped here
    }
  }
  return out;
}

/** The lesson rules shared with the page (grading, what is missing). */
let rulesPromise = null;
const lessonRules = () => (rulesPromise ??= import(pathToFileURL(path.join(ROOT, 'client/src/engineering/lesson/rules.ts')).href));

/** The tables that hold a learner's Engineering data, for export and delete. */
const MY_TABLES = ['eng_progress', 'eng_predictions', 'eng_checks', 'eng_ai_checks', 'eng_drills', 'eng_placement', 'eng_labs', 'eng_deeper', 'eng_daily', 'eng_ask', 'eng_repo'];
/** Columns never given back: a lab's seed picks its hidden variants (RISKS.md R46). */
const HIDDEN_COLUMNS = { eng_labs: ['seed'] };
/** Columns stored as JSON text, given back as JSON. */
const JSON_COLUMNS = { eng_checks: ['answers'], eng_placement: ['answers'], eng_labs: ['report'], eng_deeper: ['answer'] };
const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

/** What a learner has answered in one lesson (the shape rules.missingParts reads). */
async function answeredIn(user, lessonId) {
  const [p, a, c, d] = await Promise.all([
    all('SELECT step FROM eng_predictions WHERE user_id = ? AND lesson_id = ?', [user, lessonId]),
    all('SELECT step FROM eng_ai_checks WHERE user_id = ? AND lesson_id = ?', [user, lessonId]),
    get('SELECT MAX(score) AS best FROM eng_checks WHERE user_id = ? AND lesson_id = ?', [user, lessonId]),
    all('SELECT DISTINCT drill FROM eng_drills WHERE user_id = ? AND lesson_id = ?', [user, lessonId]),
  ]);
  return {
    predictions: p.map((r) => r.step),
    ai: a.map((r) => r.step),
    check: c?.best == null ? null : Number(c.best),
    drills: d.map((r) => r.drill),
  };
}

/** GET /progress: every lesson I started and every module's placement. */
async function progressOf(user) {
  const [rows, p, a, c, d, pl] = await Promise.all([
    all('SELECT lesson_id, version, state, done_at FROM eng_progress WHERE user_id = ?', [user]),
    all('SELECT lesson_id, step FROM eng_predictions WHERE user_id = ?', [user]),
    all('SELECT lesson_id, step FROM eng_ai_checks WHERE user_id = ?', [user]),
    all('SELECT lesson_id, MAX(score) AS best FROM eng_checks WHERE user_id = ? GROUP BY lesson_id', [user]),
    all('SELECT DISTINCT lesson_id, drill FROM eng_drills WHERE user_id = ?', [user]),
    all('SELECT module, MAX(passed) AS passed, MIN(CASE WHEN passed = 1 THEN at END) AS first_pass, MAX(at) AS last FROM eng_placement WHERE user_id = ? GROUP BY module', [user]),
  ]);
  const lessons = {};
  for (const r of rows) lessons[r.lesson_id] = { version: r.version, state: r.state, predictions: [], ai: [], check: null, drills: [], doneAt: r.done_at ?? null };
  const of = (id) => lessons[id];
  for (const r of p) of(r.lesson_id)?.predictions.push(r.step);
  for (const r of a) of(r.lesson_id)?.ai.push(r.step);
  for (const r of c) if (of(r.lesson_id)) of(r.lesson_id).check = r.best == null ? null : Number(r.best);
  for (const r of d) of(r.lesson_id)?.drills.push(r.drill);
  const placement = {};
  for (const r of pl) placement[r.module] = { passed: !!r.passed, at: Number(r.passed ? r.first_pass : r.last) };
  return { lessons, placement };
}

/** The engines a run check may use, in Node (loaded once, on the first run check). */
let enginesPromise = null;
function nodeEngines() {
  enginesPromise ??= (async () => {
    const { Sandbox } = await import(pathToFileURL(path.join(ROOT, 'client/src/engineering/engines/sandbox/engine.ts')).href);
    const serverSource = fs.readFileSync(path.join(ROOT, 'client/src/engineering/engines/sandbox/server.js'), 'utf8');
    return { sandbox: (options) => Sandbox.app(options, { serverSource }) };
  })();
  return enginesPromise;
}

/** The shared variant generator (client/src/engineering/variants/variants.ts), the same as the page's. */
let variantsPromise = null;
const variantsLib = () => (variantsPromise ??= import(pathToFileURL(path.join(ROOT, 'client/src/engineering/variants/variants.ts')).href));
/** The blocks parser the page and the checker use. */
let blocksPromise = null;
const blocksLib = () => (blocksPromise ??= import(pathToFileURL(path.join(ROOT, 'client/src/engineering/lesson/blocks.ts')).href));

/** Who a check seed names: a hash of the account, never the account itself (a seed reaches the page). */
const seedWho = (user) => crypto.createHash('sha256').update(`eng-variant:${user}`).digest('hex').slice(0, 16);
/** A device's own seed (CONTRACTS.md C7, join): its lesson, version, a device id and a try number. */
const DEVICE_SEED = /^eng-check:([0-9]{2}-[0-9]{2}):v([0-9]{1,4}):([A-Za-z0-9_-]{1,64}):([0-9]{1,6})$/;

/**
 * A lesson's seeded variant (VALUE.md V2): its values and each question's
 * right option, worked out by running the lesson's variants.ts with the
 * engines in Node. The last few hundred are kept, since a variant may run
 * the Sandbox several times.
 */
const variantCache = new Map();
async function lessonVariant(found, seed) {
  const key = `${found.lesson.id}:${found.lesson.version}:${seed}`;
  if (variantCache.has(key)) return variantCache.get(key);
  const work = (async () => {
    const { makeVariant, hasVariants } = await variantsLib();
    const { lesson, dir } = found;
    if (!hasVariants(lesson.params, lesson.check)) return { seed, values: {}, answers: Object.fromEntries(lesson.check.map((q) => [q.id, q.answer])) };
    const { parseBlocks } = await blocksLib();
    const blocks = parseBlocks(fs.readFileSync(path.join(dir, 'en.md'), 'utf8')).blocks;
    const file = path.join(dir, 'variants.ts');
    const module = fs.existsSync(file) ? await import(pathToFileURL(file).href) : {};
    const files = {};
    for (const f of [...lesson.code, ...(lesson.support ?? [])]) if (fs.existsSync(path.join(dir, f))) files[f] = fs.readFileSync(path.join(dir, f), 'utf8');
    return makeVariant({ params: lesson.params, questions: lesson.check, module, blocks, engines: await nodeEngines(), files, seed });
  })();
  variantCache.set(key, work);
  work.catch(() => variantCache.delete(key));
  if (variantCache.size > 500) variantCache.delete(variantCache.keys().next().value);
  return work;
}

/** The daily incident's shared helpers (client/src/engineering/variants/daily.ts), the same as the page's. */
let dailyPromise = null;
const dailyLib = () => (dailyPromise ??= import(pathToFileURL(path.join(ROOT, 'client/src/engineering/variants/daily.ts')).href));

/** Every daily incident: <content>/daily/<id>/case.json (CONTRACTS.md C6). */
function dailyIndex(contentDir) {
  const out = new Map();
  const root = path.join(contentDir, 'daily');
  if (!fs.existsSync(root)) return out;
  for (const id of fs.readdirSync(root)) {
    const file = path.join(root, id, 'case.json');
    if (!fs.existsSync(file)) continue;
    try {
      const c = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (c.id === id) out.set(id, { case: c, dir: path.join(root, id) });
    } catch {
      // a broken case fails npm run engineering:check; it is skipped here
    }
  }
  return out;
}

/** A daily incident's variant for a day: its values and right option, from the case's variants.ts and its lesson's files. */
async function dailyVariant(found, lessonFound, seed) {
  const key = `daily:${found.case.id}:${found.case.version}:${seed}`;
  if (variantCache.has(key)) return variantCache.get(key);
  const work = (async () => {
    const { makeVariant } = await variantsLib();
    const { caseBlocks, dailyQuestion } = await dailyLib();
    const { parseBlocks } = await blocksLib();
    const c = found.case;
    const blocks = caseBlocks(c, parseBlocks(fs.readFileSync(path.join(found.dir, 'en.md'), 'utf8')).blocks);
    const file = path.join(found.dir, 'variants.ts');
    const mod = fs.existsSync(file) ? await import(pathToFileURL(file).href) : {};
    const files = {};
    const { lesson, dir } = lessonFound;
    for (const f of [...lesson.code, ...(lesson.support ?? [])]) if (fs.existsSync(path.join(dir, f))) files[f] = fs.readFileSync(path.join(dir, f), 'utf8');
    const v = await makeVariant({ params: c.params, questions: [dailyQuestion(c)], module: { values: mod.values, answer: mod.answer }, blocks, engines: await nodeEngines(), files, seed });
    return { seed: v.seed, values: v.values, answer: v.answers.answer };
  })();
  variantCache.set(key, work);
  work.catch(() => variantCache.delete(key));
  if (variantCache.size > 500) variantCache.delete(variantCache.keys().next().value);
  return work;
}

function createEngineeringRouter({
  contentDir = process.env.NODE_ENV === 'test' && process.env.ENG_CONTENT_DIR ? process.env.ENG_CONTENT_DIR : path.join(ROOT, 'content', 'engineering'),
  labsDir = process.env.NODE_ENV === 'test' && process.env.ENG_LABS_DIR ? process.env.ENG_LABS_DIR : path.join(ROOT, 'src', 'engineering', 'labs'),
  judge,
  /** The free providers "Ask about this" may use; Guru's free chain by default (tests pass a fake). */
  askProviders = () => require('../voice/guru').chain(),
  /** How the Project map reaches GitHub's archive host (tests pass a fake; R24). */
  repoFetch = (...a) => fetch(...a),
  /** Requests a minute per learner: a refused or missing repository gives the day's share back, so this bounds how often GitHub is asked. */
  repoPerMinute = 5,
  /** The studio's second source of lessons: the fixture course the tests and the staff preview use. */
  fixtureDir = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'content'),
  /** The third: a copy of the fixture lesson broken on purpose, which every check of the lesson runner must fail. */
  brokenDir = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'broken'),
  /** Staff decide the studio routes (tests pass their own). */
  isStaff = (req) => !!require('../middleware/auth').getSessionUser(req)?.username && require('../authz/permissions').hasAnyAdminPerm(req),
} = {}) {
  const router = express.Router();
  const auth = requireAuthenticatedUser;
  const j = judge ?? createJudge({ contentDir, labsDir });
  // Whatever was queued or running before a restart will never finish: say so.
  if (!judge) setImmediate(() => j.store?.abandonUnfinished?.().catch(() => {}));
  const submitLimit = userLimiter(10, 60 * 1000);
  const resultLimit = userLimiter(120, 60 * 1000);
  const deeperLimit = userLimiter(30, 60 * 1000);
  let lessons = null;
  const lessonsById = () => (lessons ??= lessonIndex(contentDir));
  const json = express.json({ limit: '1mb' });

  router.post('/api/engineering/labs/:module/submit', auth, submitLimit, json, async (req, res) => {
    try {
      const r = await j.submit(req.sessionUser.username, req.params.module, req.body?.files);
      res.status(r.status).json(r.body);
    } catch (e) {
      console.warn('[engineering] lab submit failed', e?.message);
      res.status(500).json({ error: 'eng.ui.lab.unavailable' });
    }
  });

  router.get('/api/engineering/labs/:module/result', auth, resultLimit, async (req, res) => {
    try {
      const r = await j.result(req.sessionUser.username, req.params.module);
      res.set('Cache-Control', 'no-store');
      res.status(r.status).json(r.body);
    } catch (e) {
      console.warn('[engineering] lab result failed', e?.message);
      res.status(500).json({ error: 'eng.ui.lab.unavailable' });
    }
  });

  const answerLimit = userLimiter(120, 60 * 1000);
  const readLimit = userLimiter(120, 60 * 1000);
  const dataLimit = userLimiter(10, 60 * 1000);
  let placements = null;
  const placementsByModule = () => (placements ??= placementIndex(contentDir));
  /** A handler that answers 500 with a message id when something unexpected fails. */
  const safe = (what, fn) => async (req, res) => {
    try {
      await fn(req, res);
    } catch (e) {
      console.warn(`[engineering] ${what} failed`, e?.message);
      if (!res.headersSent) res.status(500).json({ error: 'eng.ui.player.unavailable' });
    }
  };
  /** A lesson a learner may use: a draft (waiting for the owner's approval, LESSON-SPEC.md §7) only for staff. */
  const learnerLesson = (req, id) => {
    const found = lessonsById().get(id);
    return found && (!found.lesson.draft || isStaff(req)) ? found : null;
  };
  /** The lesson named in the address, or a 404 already sent. */
  const lessonOf = (req, res) => {
    const found = learnerLesson(req, req.params.id);
    if (!found) res.status(404).json({ error: 'eng.ui.player.unknown-lesson' });
    return found?.lesson ?? null;
  };
  /** A lesson becomes "started" with its first answer. */
  const start = (user, lesson) =>
    run("INSERT OR IGNORE INTO eng_progress (user_id, lesson_id, version, state, read_at, done_at) VALUES (?, ?, ?, 'started', ?, NULL)", [user, lesson.id, lesson.version, Date.now()]);

  router.get('/api/engineering/progress', auth, readLimit, safe('progress', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json(await progressOf(req.sessionUser.username));
  }));

  router.post('/api/engineering/lessons/:id/predictions', auth, answerLimit, json, safe('prediction', async (req, res) => {
    const lesson = lessonOf(req, res);
    if (!lesson) return;
    const { predictionValid, predictionRight } = await lessonRules();
    const step = lesson.steps.find((s) => s.id === req.body?.step && s.kind === 'predict');
    if (!step || !predictionValid(step, req.body?.option)) return res.status(400).json({ error: 'eng.ui.player.bad-answer' });
    const user = req.sessionUser.username;
    await start(user, lesson);
    await run('INSERT OR IGNORE INTO eng_predictions (user_id, lesson_id, step, option, correct, at) VALUES (?, ?, ?, ?, ?, ?)', [
      user, lesson.id, step.id, String(req.body.option), predictionRight(step, req.body.option) ? 1 : 0, Date.now(),
    ]);
    res.json({ ok: true });
  }));

  /** My check tries so far: each try gets a new variant. */
  const checkTries = async (user, lessonId) => Number((await get('SELECT COUNT(*) AS n FROM eng_checks WHERE user_id = ? AND lesson_id = ?', [user, lessonId]))?.n ?? 0);
  const checkSeedOf = (lesson, user, n) => `eng-check:${lesson.id}:v${lesson.version}:${seedWho(user)}:${n}`;

  router.get('/api/engineering/lessons/:id/variant', auth, readLimit, safe('variant', async (req, res) => {
    const lesson = lessonOf(req, res);
    if (!lesson) return;
    res.set('Cache-Control', 'no-store');
    const user = req.sessionUser.username;
    const n = await checkTries(user, lesson.id);
    const seed = checkSeedOf(lesson, user, n);
    const v = await lessonVariant(learnerLesson(req, lesson.id), seed);
    res.json({ n, seed, values: v.values });
  }));

  router.post('/api/engineering/lessons/:id/check', auth, answerLimit, json, safe('check', async (req, res) => {
    const lesson = lessonOf(req, res);
    if (!lesson) return;
    const { grade, answersSome } = await lessonRules();
    const answers = req.body?.answers;
    if (!lesson.check.length || !answersSome(lesson.check, answers)) return res.status(400).json({ error: 'eng.ui.player.bad-answer' });
    const user = req.sessionUser.username;
    // Graded against the variant the page showed: the current try, or an earlier one of mine.
    const tries = await checkTries(user, lesson.id);
    const asked = req.body?.variant;
    if (asked !== undefined && (!Number.isInteger(asked) || asked < 0 || asked > tries)) return res.status(400).json({ error: 'eng.ui.player.bad-answer' });
    const variant = await lessonVariant(learnerLesson(req, lesson.id), checkSeedOf(lesson, user, asked ?? tries));
    const g = grade(lesson.check, answers, variant.answers);
    const kept = Object.fromEntries(Object.entries(g.reasons).filter(([, r]) => r.picked).map(([id, r]) => [id, r.picked]));
    await start(user, lesson);
    await run('INSERT INTO eng_checks (user_id, lesson_id, answers, score, at) VALUES (?, ?, ?, ?, ?)', [user, lesson.id, JSON.stringify(kept), g.correct / g.total, Date.now()]);
    res.json({ correct: g.correct, reasons: g.reasons });
  }));

  router.post('/api/engineering/lessons/:id/ai-check', auth, answerLimit, json, safe('ai-check', async (req, res) => {
    const lesson = lessonOf(req, res);
    if (!lesson) return;
    const { aiCheckValid } = await lessonRules();
    const step = lesson.steps.find((s) => s.id === req.body?.step && s.kind === 'ai-check');
    if (!step || !aiCheckValid(step, req.body?.answer)) return res.status(400).json({ error: 'eng.ui.player.bad-answer' });
    const user = req.sessionUser.username;
    const correct = req.body.answer === String(step.answer);
    await start(user, lesson);
    await run('INSERT OR IGNORE INTO eng_ai_checks (user_id, lesson_id, step, answer, correct, at) VALUES (?, ?, ?, ?, ?, ?)', [user, lesson.id, step.id, req.body.answer, correct ? 1 : 0, Date.now()]);
    res.json({ ok: true, correct });
  }));

  router.post('/api/engineering/lessons/:id/drill', auth, answerLimit, json, safe('drill', async (req, res) => {
    const lesson = lessonOf(req, res);
    if (!lesson) return;
    const { MAX_DRILL_CHARS } = await lessonRules();
    const drill = req.body?.drill;
    const answer = typeof req.body?.answer === 'string' ? req.body.answer.trim() : '';
    if (!lesson.drill.includes(drill)) return res.status(400).json({ error: 'eng.ui.player.bad-answer' });
    if (!answer || [...answer].length > MAX_DRILL_CHARS) return res.status(400).json({ error: 'eng.ui.drill.too-long' });
    const user = req.sessionUser.username;
    await start(user, lesson);
    await run('INSERT INTO eng_drills (user_id, lesson_id, drill, answer, at) VALUES (?, ?, ?, ?, ?)', [user, lesson.id, drill, answer, Date.now()]);
    res.json({ ok: true });
  }));

  router.post('/api/engineering/lessons/:id/complete', auth, answerLimit, safe('complete', async (req, res) => {
    const lesson = lessonOf(req, res);
    if (!lesson) return;
    const { missingParts } = await lessonRules();
    const user = req.sessionUser.username;
    const missing = missingParts(lesson, await answeredIn(user, lesson.id));
    if (missing.length) return res.status(409).json({ missing });
    await start(user, lesson);
    // Marked once: a lesson already done keeps its first date and version.
    await run("UPDATE eng_progress SET state = 'done', version = ?, done_at = ? WHERE user_id = ? AND lesson_id = ? AND state <> 'done'", [lesson.version, Date.now(), user, lesson.id]);
    res.json({ ok: true });
  }));

  router.post('/api/engineering/placement/:module', auth, answerLimit, json, safe('placement', async (req, res) => {
    const placement = placementsByModule().get(req.params.module);
    if (!placement) return res.status(404).json({ error: 'eng.ui.placement.unknown' });
    const { gradePlacement, answersSome } = await lessonRules();
    if (!answersSome(placement.questions, req.body?.answers)) return res.status(400).json({ error: 'eng.ui.player.bad-answer' });
    const g = gradePlacement(placement, req.body.answers);
    const kept = Object.fromEntries(Object.entries(g.reasons).filter(([, r]) => r.picked).map(([id, r]) => [id, r.picked]));
    await run('INSERT INTO eng_placement (user_id, module, answers, score, passed, at) VALUES (?, ?, ?, ?, ?, ?)', [
      req.sessionUser.username, placement.module, JSON.stringify(kept), g.correct / g.total, g.passed ? 1 : 0, Date.now(),
    ]);
    res.json(g);
  }));

  /*
    Try before signing up (PRESENTATION.md §4): a visitor's learning kept on
    their device (the player's device store) joins their account once, when
    they sign in. Nothing is trusted as sent: every answer is checked and
    graded by the same rules as a live answer, a lesson becomes done only if
    the server finds it earned, the first answer on the server still stands,
    and sending the same data again adds nothing (rows already here are kept
    once). The page then clears the device copy.
  */
  const joinJson = express.json({ limit: '512kb' });
  router.post('/api/engineering/me/join', auth, dataLimit, joinJson, safe('join', async (req, res) => {
    const { predictionValid, predictionRight, aiCheckValid, grade, answersSome, gradePlacement, missingParts, MAX_DRILL_CHARS } = await lessonRules();
    const user = req.sessionUser.username;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const lessons = body.lessons && typeof body.lessons === 'object' ? Object.entries(body.lessons).slice(0, 300) : [];
    const placement = body.placement && typeof body.placement === 'object' ? Object.entries(body.placement).slice(0, 40) : [];
    const now = Date.now();
    // a time from the device: kept when it is a plausible past moment, else now
    const when = (at) => (Number.isFinite(at) && at <= now && at > now - 2 * 365 * 24 * 3600 * 1000 ? Math.round(at) : now);
    const out = { lessons: 0, done: 0, placement: 0 };
    for (const [id, l] of lessons) {
      const found = learnerLesson(req, id);
      if (!found || !l || typeof l !== 'object') continue;
      const lesson = found.lesson;
      let joined = false;
      for (const [stepId, option] of Object.entries(l.predictionAnswers || {}).slice(0, 50)) {
        const step = lesson.steps.find((s) => s.id === stepId && s.kind === 'predict');
        if (!step || !predictionValid(step, option)) continue;
        await start(user, lesson);
        const r = await run('INSERT OR IGNORE INTO eng_predictions (user_id, lesson_id, step, option, correct, at) VALUES (?, ?, ?, ?, ?, ?)', [user, lesson.id, step.id, String(option), predictionRight(step, option) ? 1 : 0, now]);
        if (r?.changes) joined = true;
      }
      for (const [stepId, answer] of Object.entries(l.aiAnswers || {}).slice(0, 50)) {
        const step = lesson.steps.find((s) => s.id === stepId && s.kind === 'ai-check');
        if (!step || !aiCheckValid(step, answer)) continue;
        await start(user, lesson);
        const r = await run('INSERT OR IGNORE INTO eng_ai_checks (user_id, lesson_id, step, answer, correct, at) VALUES (?, ?, ?, ?, ?, ?)', [user, lesson.id, step.id, answer, answer === String(step.answer) ? 1 : 0, now]);
        if (r?.changes) joined = true;
      }
      for (const c of (Array.isArray(l.checks) ? l.checks : []).slice(0, 20)) {
        if (!lesson.check.length || !answersSome(lesson.check, c?.answers)) continue;
        // a device's own variant (its seed names this lesson and version); without one, a seeded question has no right option
        const m = typeof c.seed === 'string' ? DEVICE_SEED.exec(c.seed) : null;
        const key = m && m[1] === lesson.id && Number(m[2]) === lesson.version ? (await lessonVariant(learnerLesson(req, lesson.id), c.seed)).answers : undefined;
        const g = grade(lesson.check, c.answers, key);
        const kept = JSON.stringify(Object.fromEntries(Object.entries(g.reasons).filter(([, r]) => r.picked).map(([q, r]) => [q, r.picked])));
        const at = when(c.at);
        if (await get('SELECT 1 FROM eng_checks WHERE user_id = ? AND lesson_id = ? AND answers = ? AND at = ?', [user, lesson.id, kept, at])) continue;
        await start(user, lesson);
        await run('INSERT INTO eng_checks (user_id, lesson_id, answers, score, at) VALUES (?, ?, ?, ?, ?)', [user, lesson.id, kept, g.correct / g.total, at]);
        joined = true;
      }
      for (const d of (Array.isArray(l.drillAnswers) ? l.drillAnswers : []).slice(0, 50)) {
        const answer = typeof d?.answer === 'string' ? d.answer.trim() : '';
        if (!lesson.drill.includes(d?.drill) || !answer || [...answer].length > MAX_DRILL_CHARS) continue;
        const at = when(d.at);
        if (await get('SELECT 1 FROM eng_drills WHERE user_id = ? AND lesson_id = ? AND drill = ? AND answer = ? AND at = ?', [user, lesson.id, d.drill, answer, at])) continue;
        await start(user, lesson);
        await run('INSERT INTO eng_drills (user_id, lesson_id, drill, answer, at) VALUES (?, ?, ?, ?, ?)', [user, lesson.id, d.drill, answer, at]);
        joined = true;
      }
      if (joined) out.lessons++;
      // done only when the server, with everything now joined, finds it earned
      if (l.state === 'done' && !missingParts(lesson, await answeredIn(user, lesson.id)).length) {
        await start(user, lesson);
        const r = await run("UPDATE eng_progress SET state = 'done', version = ?, done_at = ? WHERE user_id = ? AND lesson_id = ? AND state <> 'done'", [lesson.version, when(l.doneAt), user, lesson.id]);
        if (r?.changes) out.done++;
      }
    }
    for (const [module, p] of placement) {
      const pl = placementsByModule().get(module);
      if (!pl) continue;
      for (const tr of (Array.isArray(p?.tries) ? p.tries : []).slice(0, 10)) {
        if (!answersSome(pl.questions, tr?.answers)) continue;
        const g = gradePlacement(pl, tr.answers);
        const kept = JSON.stringify(Object.fromEntries(Object.entries(g.reasons).filter(([, r]) => r.picked).map(([q, r]) => [q, r.picked])));
        const at = when(tr.at);
        if (await get('SELECT 1 FROM eng_placement WHERE user_id = ? AND module = ? AND answers = ? AND at = ?', [user, pl.module, kept, at])) continue;
        await run('INSERT INTO eng_placement (user_id, module, answers, score, passed, at) VALUES (?, ?, ?, ?, ?, ?)', [user, pl.module, kept, g.correct / g.total, g.passed ? 1 : 0, at]);
        out.placement++;
      }
    }
    res.json({ ok: true, joined: out });
  }));

  router.get('/api/engineering/me/export', auth, dataLimit, safe('export', async (req, res) => {
    const user = req.sessionUser.username;
    const out = { kind: 'nexora-engineering-export', version: 1, exportedAt: new Date().toISOString(), tables: {} };
    for (const table of MY_TABLES) {
      const rows = await all(`SELECT * FROM ${table} WHERE user_id = ?`, [user]);
      out.tables[table] = rows.map((r) => {
        const row = { ...r };
        delete row.user_id;
        for (const c of HIDDEN_COLUMNS[table] ?? []) delete row[c];
        for (const c of JSON_COLUMNS[table] ?? []) if (typeof row[c] === 'string') row[c] = parse(row[c]);
        return row;
      });
    }
    res.set('Cache-Control', 'no-store');
    res.set('Content-Disposition', 'attachment; filename="nexora-engineering.json"');
    res.json(out);
  }));

  // "Ask about this" (P09): the record answers on the page first; this is Guru, on free providers, with the guards in engineering/ask.js.
  const askLimit = userLimiter(10, 60 * 1000);
  const blocksOf = new Map();
  /** A lesson's English text blocks (for the Leak Guard), read once. */
  const lessonBlocks = async (found) => {
    if (!blocksOf.has(found.lesson.id)) {
      const { parseBlocks } = await import(pathToFileURL(path.join(ROOT, 'client/src/engineering/lesson/blocks.ts')).href);
      const file = path.join(found.dir, 'en.md');
      blocksOf.set(found.lesson.id, fs.existsSync(file) ? parseBlocks(fs.readFileSync(file, 'utf8')) : {});
    }
    return blocksOf.get(found.lesson.id);
  };
  router.post('/api/engineering/ask', auth, askLimit, json, safe('ask', async (req, res) => {
    const found = learnerLesson(req, req.body?.lesson);
    const snapshot = ask.validSnapshot(req.body, found?.lesson);
    if (!snapshot) return res.status(400).json({ error: 'eng.ui.ask.bad' });
    const user = req.sessionUser.username;
    if (require('../voice/guru').offTopic(snapshot.question)) return res.json({ notice: 'eng.ui.ask.off-topic' });
    // The fair share: count first, so two quick questions can't both slip past the limit.
    const day = new Date().toISOString().slice(0, 10);
    await run('INSERT INTO eng_ask (user_id, day, n) VALUES (?, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1', [user, day]);
    const used = await get('SELECT n FROM eng_ask WHERE user_id = ? AND day = ?', [user, day]);
    const limit = ask.ASK_DAILY();
    if (Number(used?.n) > limit) return res.status(429).json({ error: 'eng.ui.ask.share', limit });
    const guarded = ask.protectedAnswers(found.lesson, await lessonBlocks(found), await answeredIn(user, found.lesson.id));
    const out = await ask.askEngineering({ snapshot, guarded, providers: askProviders() });
    // No free provider answered: that question doesn't use up the share.
    if (out.notice === 'eng.ui.ask.unavailable') await run('UPDATE eng_ask SET n = n - 1 WHERE user_id = ? AND day = ? AND n > 0', [user, day]);
    res.json({ ...out, left: Math.max(0, limit - Number(used?.n) + (out.notice === 'eng.ui.ask.unavailable' ? 1 : 0)) });
  }));

  // The Project map's "your own project" (P11, RISKS.md R24): a public GitHub
  // repository streamed from GitHub's archive host, never stored. Only the
  // owner and name are taken from the address; the server builds the one
  // address it fetches. Counted first, and given back when nothing reached the learner.
  const repoLimit = userLimiter(repoPerMinute, 60 * 1000);
  router.get('/api/engineering/repo', auth, repoLimit, safe('repo', async (req, res) => {
    const target = repo.parseRepoUrl(req.query.url);
    if (!target) return res.status(400).json({ error: 'eng.ui.map.repo.address' });
    const user = req.sessionUser.username;
    const day = new Date().toISOString().slice(0, 10);
    await run('INSERT INTO eng_repo (user_id, day, n) VALUES (?, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1', [user, day]);
    const used = await get('SELECT n FROM eng_repo WHERE user_id = ? AND day = ?', [user, day]);
    if (Number(used?.n) > repo.DAILY) {
      await run('UPDATE eng_repo SET n = n - 1 WHERE user_id = ? AND day = ? AND n > 0', [user, day]);
      return res.status(429).json({ error: 'eng.ui.map.repo.share', limit: repo.DAILY });
    }
    // nothing reached the learner: the share is given back before the error answer goes out
    await repo.streamArchive(target, res, { fetchImpl: repoFetch, beforeError: () => run('UPDATE eng_repo SET n = n - 1 WHERE user_id = ? AND day = ? AND n > 0', [user, day]) });
  }));

  router.delete('/api/engineering/me', auth, dataLimit, safe('delete', async (req, res) => {
    const user = req.sessionUser.username;
    await runBatch(MY_TABLES.map((table) => [`DELETE FROM ${table} WHERE user_id = ?`, [user]]));
    res.json({ ok: true });
  }));

  router.post('/api/engineering/lessons/:id/deeper', auth, deeperLimit, json, async (req, res) => {
    const found = learnerLesson(req, req.params.id);
    const problem = found?.lesson.deeper?.problems.find((p) => p.id === req.body?.problem);
    if (!problem) return res.status(400).json({ error: 'eng.ui.deeper.unknown' });
    const answer = req.body?.answer;
    const stored = JSON.stringify(answer ?? null);
    if (answer === undefined || Buffer.byteLength(stored, 'utf8') > MAX_ANSWER_BYTES) return res.status(400).json({ error: 'eng.ui.deeper.too-big' });
    let correct;
    try {
      const { checkDeeper } = await import(pathToFileURL(path.join(ROOT, 'client/src/engineering/lesson/deeper.ts')).href);
      if (problem.check?.type === 'run') {
        const runs = await import(pathToFileURL(path.join(found.dir, 'deeper.ts')).href);
        correct = await checkDeeper(problem, answer, runs, await nodeEngines());
      } else correct = await checkDeeper(problem, answer);
    } catch (e) {
      console.warn('[engineering] deeper check failed', e?.message);
      return res.status(503).json({ error: 'eng.ui.deeper.unavailable' });
    }
    try {
      await run('INSERT INTO eng_deeper (user_id, lesson_id, problem, answer, correct, at) VALUES (?, ?, ?, ?, ?, ?)', [
        req.sessionUser.username,
        found.lesson.id,
        problem.id,
        stored,
        correct === null ? null : correct ? 1 : 0,
        Date.now(),
      ]);
    } catch (e) {
      console.warn('[engineering] deeper record failed', e?.message);
    }
    res.json({ correct });
  });

  // ---------------------------------------------------------------- the quality rig (P10)

  // A failure on a learner's device: anonymous counts only (rig.js says what is accepted).
  const errorLimit = rig.ipLimiter(30, 60 * 1000);
  const smallJson = express.json({ limit: '4kb' });
  let fixtures = null;
  const fixturesById = () => (fixtures ??= lessonIndex(fixtureDir));
  /*
    The daily incident (VALUE.md V2, CONTRACTS.md C7): one short case a day,
    the same for everyone, the day being the date in India. Anyone may read
    it; answering needs an account, once a day, and a right answer adds XP.
  */
  let dailies = null;
  const dailyById = () => (dailies ??= dailyIndex(contentDir));
  /** Today's case, among those whose lesson is published. */
  const today = async () => {
    const { indiaDay, dailyCaseOf, dailySeed } = await dailyLib();
    const day = indiaDay(Date.now());
    const open = [...dailyById().entries()].filter(([, d]) => {
      const l = lessonsById().get(d.case.lesson);
      return l && !l.lesson.draft;
    });
    const id = dailyCaseOf(day, open.map(([i]) => i));
    if (!id) return null;
    const found = dailyById().get(id);
    return { day, found, lessonFound: lessonsById().get(found.case.lesson), seed: dailySeed(day) };
  };
  const dailyStreak = async (user, day) => {
    const { streakFromDays } = require('./gate-me');
    const rows = await all('SELECT day FROM eng_daily WHERE user_id = ? ORDER BY day DESC LIMIT 400', [user]);
    return streakFromDays(rows.map((r) => r.day), day);
  };

  router.get('/api/engineering/daily', errorLimit, safe('daily', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const t = await today();
    if (!t) return res.status(404).json({ error: 'eng.ui.daily.none' });
    const c = t.found.case;
    const v = await dailyVariant(t.found, t.lessonFound, t.seed);
    const out = { day: t.day, case: c.id, version: c.version, lesson: c.lesson, values: v.values, minutes: c.minutes };
    const user = getSessionUser(req)?.username;
    if (user) {
      const row = await get('SELECT option, correct FROM eng_daily WHERE user_id = ? AND day = ?', [user, t.day]);
      if (row) out.answered = { option: row.option, correct: !!row.correct, answer: v.answer };
      out.streak = await dailyStreak(user, t.day);
    }
    res.json(out);
  }));

  router.post('/api/engineering/daily', auth, answerLimit, json, safe('daily-answer', async (req, res) => {
    const t = await today();
    if (!t) return res.status(404).json({ error: 'eng.ui.daily.none' });
    const c = t.found.case;
    const option = req.body?.option;
    if (req.body?.day !== t.day || typeof option !== 'string' || !c.options.includes(option)) return res.status(400).json({ error: 'eng.ui.daily.bad-answer' });
    const user = req.sessionUser.username;
    const v = await dailyVariant(t.found, t.lessonFound, t.seed);
    const correct = option === v.answer;
    const r = await run('INSERT OR IGNORE INTO eng_daily (user_id, day, case_id, version, option, correct, at) VALUES (?, ?, ?, ?, ?, ?, ?)', [user, t.day, c.id, c.version, option, correct ? 1 : 0, Date.now()]);
    if (!r?.changes) return res.status(409).json({ error: 'eng.ui.daily.answered' });
    res.json({ correct, answer: v.answer, streak: await dailyStreak(user, t.day) });
  }));

  router.post('/api/engineering/errors', errorLimit, smallJson, safe('errors', async (req, res) => {
    const report = rig.validDeviceError(req.body);
    if (!report || !(lessonsById().has(report.lesson) || fixturesById().has(report.lesson))) return res.status(400).json({ error: 'eng.ui.studio.bad-report' });
    const day = new Date().toISOString().slice(0, 10);
    // A flood of different reports in one day stops being stored, never the page.
    const rows = await get('SELECT COUNT(*) AS c FROM eng_errors WHERE day = ?', [day]);
    const frames = report.frames.join(' < ');
    if (Number(rows?.c) >= 2000) {
      await run('UPDATE eng_errors SET n = n + 1 WHERE day = ? AND lesson = ? AND step = ? AND engine = ? AND version = ? AND name = ? AND frames = ?', [day, report.lesson, report.step, report.engine, report.version, report.name, frames]);
    } else {
      await run(
        `INSERT INTO eng_errors (day, lesson, step, engine, version, name, frames, n) VALUES (?, ?, ?, ?, ?, ?, ?, 1)
         ON CONFLICT(day, lesson, step, engine, version, name, frames) DO UPDATE SET n = n + 1`,
        [day, report.lesson, report.step, report.engine, report.version, report.name, frames],
      );
    }
    res.status(204).end();
  }));

  // The studio's API is staff only; everyone else gets the ordinary 404.
  const staffOnly = (req, res, next) => (isStaff(req) ? next() : res.status(404).json({ error: 'eng.ui.player.unknown-lesson' }));
  let broken = null;
  const studioSources = () => ({
    course: { dir: contentDir, lessons: lessonsById() },
    fixture: { dir: fixtureDir, lessons: fixturesById() },
    // It shares the fixture course's common files, so its findings are its own faults.
    broken: { dir: fixtureDir, lessons: (broken ??= lessonIndex(brokenDir)) },
  });
  router.get('/api/engineering/studio/check/:source/:id', staffOnly, safe('studio-check', async (req, res) => {
    const source = studioSources()[req.params.source];
    const found = source?.lessons.get(req.params.id);
    if (!found) return res.status(404).json({ error: 'eng.ui.player.unknown-lesson' });
    const C = await import(pathToFileURL(path.join(ROOT, 'scripts/engineering/check.mjs')).href);
    // Read fresh each time: the studio is where a lesson is being written.
    const shared = C.loadShared(source.dir);
    const findings = [...shared.problems, ...C.checkLesson(found.dir, shared), ...(await C.checkDeeperExamples(found.dir))];
    res.json({ findings });
  }));
  router.get('/api/engineering/studio/health', staffOnly, safe('studio-health', async (req, res) => {
    const last = await get('SELECT report FROM eng_health ORDER BY id DESC LIMIT 1');
    const since = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const errors = await all(
      `SELECT lesson, step, engine, version, name, frames, SUM(n) AS n, MAX(day) AS last FROM eng_errors WHERE day >= ?
       GROUP BY lesson, step, engine, version, name, frames ORDER BY n DESC LIMIT 100`,
      [since],
    );
    res.json({ report: last ? JSON.parse(last.report) : null, errors: errors.map((e) => ({ ...e, n: Number(e.n), frames: e.frames ? e.frames.split(' < ') : [] })) });
  }));
  router.post('/api/engineering/studio/health', express.json({ limit: '128kb' }), safe('studio-health-post', async (req, res) => {
    if (!rig.healthTokenOk(req.get('authorization'))) return res.status(404).json({ error: 'eng.ui.player.unknown-lesson' });
    const report = rig.validHealthReport(req.body?.report);
    if (!report) return res.status(400).json({ error: 'eng.ui.studio.bad-report' });
    await run('INSERT INTO eng_health (at, ok, report) VALUES (?, ?, ?)', [report.at, report.ok ? 1 : 0, JSON.stringify(report)]);
    // A year of weekly reports is plenty.
    await run('DELETE FROM eng_health WHERE id NOT IN (SELECT id FROM eng_health ORDER BY id DESC LIMIT 60)');
    res.json({ ok: true });
  }));

  return router;
}

module.exports = { createEngineeringRouter, lessonIndex, placementIndex, MY_TABLES };
