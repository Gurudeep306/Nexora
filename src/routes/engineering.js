/*
  Nexora Engineering's server API (docs/engineering/CONTRACTS.md C7). Phase
  P46 adds the labs and "Go deeper"; P08 adds progress, predictions, checks,
  completion, Ask and the learner's own data.

    POST /api/engineering/labs/:module/submit   { files } → 202 { state: "queued" }
    GET  /api/engineering/labs/:module/result   → { state, score?, report? }
    POST /api/engineering/lessons/:id/deeper    { problem, answer } → { correct }

  Labs are judged here, never in the browser (src/engineering/judge.js,
  RISKS.md R46). Go deeper answers are practice: checked with the same
  function the page uses (client/src/engineering/lesson/deeper.ts), recorded
  in eng_deeper, and never read by the Proof page or readiness.
  Signed-in members only.
*/
'use strict';

const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { run } = require('../db');
const { requireAuthenticatedUser } = require('../middleware/auth');
const { createJudge } = require('../engineering/judge');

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

function createEngineeringRouter({
  contentDir = process.env.NODE_ENV === 'test' && process.env.ENG_CONTENT_DIR ? process.env.ENG_CONTENT_DIR : path.join(ROOT, 'content', 'engineering'),
  labsDir = process.env.NODE_ENV === 'test' && process.env.ENG_LABS_DIR ? process.env.ENG_LABS_DIR : path.join(ROOT, 'src', 'engineering', 'labs'),
  judge,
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

  router.post('/api/engineering/lessons/:id/deeper', auth, deeperLimit, json, async (req, res) => {
    const found = lessonsById().get(req.params.id);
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

  return router;
}

module.exports = { createEngineeringRouter, lessonIndex };
