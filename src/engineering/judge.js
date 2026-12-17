/*
  The lab judge (docs/engineering/RISKS.md R46, CONTRACTS.md C7): the pass
  that counts is decided here, on the server, never in the browser.

  A module's lab is two halves:
  - content/engineering/<module>/lab/: lab.json (limits, the number of
    variants, the visible and hidden test ids), the starter files, the text
    and the visible tests. The browser may load all of it.
  - src/engineering/labs/<module>.js: the hidden tests and variant(rng), which
    makes one seeded variant. Server code only: it is never served.

  A submission is the learner's files (the starter's names only). It waits in
  one queue for the whole server (one run at a time: the server is small) and
  each learner has at most one submission queued or running. The judge picks
  a fresh random seed, makes `variants` variants from it, and runs every
  hidden test on each, with the learner's code inside jsrun (QuickJS, every
  step counted): a step limit per call and a wall-clock limit per variant.
  The learner's code never runs as Node code.

  What leaves the server: the state, the score (passed variants ÷ all) and,
  for each hidden test that failed, its id, a message id (eng.ui.lab.*) and
  the values the learner's own code produced. Never the seed, a variant's
  inputs or an expected result.
*/
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..', '..');
const JSRUN = path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'jsrun', 'host.ts');

/** mulberry32: a small seeded generator for variant(rng). Deterministic: one seed, one variant. */
function rngOf(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class LabCodeError extends Error {
  constructor(kind, detail) {
    super(detail || kind);
    this.kind = kind; // 'limit' | 'error'
  }
}

/** The value a call returned, from jsrun's events: the `return` recorded just before the outermost call.exit. */
function returnValue(events) {
  let value;
  for (const e of events) {
    if (e.kind === 'var.set' && e.data && e.data.name === 'return') value = e.data.value;
    if (e.kind === 'call.exit' && e.data && e.data.depth === 0) return value;
  }
  return undefined;
}

/**
 * The harness the judge adds beside the learner's files: it imports them,
 * calls one export inside try/catch and returns the outcome as JSON text, so
 * a thrown error is told apart from a function that returns nothing.
 * (A learner's export runs synchronously; a lab with async exports needs
 * the harness to await, which jsrun's recorded return cannot carry.)
 */
const HARNESS = 'nexora-lab-harness.js';
function harnessSource(names) {
  const lines = names.map((n, i) => `import * as m${i} from './${n}'`);
  lines.push(`const mods = { ${names.map((n, i) => `'./${n}': m${i}`).join(', ')} }`);
  lines.push('export function run(mod, exp, argsJson) {');
  lines.push('  try { const v = mods[mod][exp](...JSON.parse(argsJson)); return JSON.stringify({ ok: true, v: v }) }');
  lines.push("  catch (e) { return JSON.stringify({ ok: false, e: e && e.name ? String(e.name) : 'Error' }) }");
  lines.push('}');
  return lines.join('\n') + '\n';
}

/** Only short strings and numbers go back to the learner. */
function cleanValues(values) {
  if (!values || typeof values !== 'object') return undefined;
  const out = {};
  for (const [k, v] of Object.entries(values).slice(0, 8)) {
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (typeof v === 'string') out[k] = v.slice(0, 200);
  }
  return Object.keys(out).length ? out : undefined;
}

/**
 * The default store: the core database (src/db.js). Tests may pass their own.
 */
function dbStore() {
  const db = require('../db');
  return {
    async insert(row) {
      const r = await db.run(
        'INSERT INTO eng_labs (user_id, module, version, seed, state, score, report, at) VALUES (?, ?, ?, ?, ?, NULL, NULL, ?)',
        [row.user, row.module, row.version, row.seed, row.state, row.at],
      );
      return Number(r.lastInsertRowid ?? r.lastID);
    },
    async update(id, { state, score = null, report = null }) {
      await db.run('UPDATE eng_labs SET state = ?, score = ?, report = ? WHERE id = ?', [state, score, report == null ? null : JSON.stringify(report), id]);
    },
    async latest(user, module) {
      const r = await db.get('SELECT state, score, report FROM eng_labs WHERE user_id = ? AND module = ? ORDER BY id DESC LIMIT 1', [user, module]);
      return r ? { state: r.state, score: r.score, report: r.report ? JSON.parse(r.report) : null } : null;
    },
    /** after a restart, nothing is running any more: what was queued or running ends as an error, to be submitted again */
    async abandonUnfinished() {
      await db.run("UPDATE eng_labs SET state = 'error', report = ? WHERE state IN ('queued', 'running')", [JSON.stringify({ passed: 0, total: 0, failures: [{ test: 'judge', message: 'eng.ui.lab.restarted' }] })]);
    },
  };
}

/**
 * createJudge({ contentDir, labsDir, store, loadJsrun }) → { labs(), submit(), result(), idle() }
 */
function createJudge({
  contentDir = path.join(ROOT, 'content', 'engineering'),
  labsDir = path.join(ROOT, 'src', 'engineering', 'labs'),
  store = dbStore(),
  loadJsrun = () => import(pathToFileURL(JSRUN).href),
  log = (...a) => console.warn('[eng-judge]', ...a),
} = {}) {
  const cache = new Map();
  /** module → { lab, hidden, starterNames } or null when the module has no lab */
  function lab(module) {
    if (!/^[0-9]{2}-[a-z0-9]+(-[a-z0-9]+)*$/.test(String(module))) return null;
    if (cache.has(module)) return cache.get(module);
    let found = null;
    const labFile = path.join(contentDir, module, 'lab', 'lab.json');
    const hiddenFile = path.join(labsDir, `${module}.js`);
    if (fs.existsSync(labFile) && fs.existsSync(hiddenFile)) {
      const l = JSON.parse(fs.readFileSync(labFile, 'utf8'));
      const hidden = require(hiddenFile);
      found = { lab: l, hidden, starterNames: new Set(l.starter.map((f) => f.replace(/^starter\//, ''))) };
    }
    cache.set(module, found);
    return found;
  }

  const queue = [];
  const active = new Set(); // users with a submission queued or running
  let running = null;
  let idleWaiters = [];

  async function runVariant(files, limits, variant, tests, jsrunMod) {
    const engine = jsrunMod.jsrun();
    // only JavaScript files run in jsrun; a toy machine program (Module 15) is plain text the tests read from `files`
    const code = Object.fromEntries(Object.entries(files).filter(([name]) => /\.(m?js|ts)$/.test(name)));
    const record = {
      engine: 'jsrun',
      engineVersion: jsrunMod.JSRUN_VERSION,
      seed: 1,
      inputs: { files: { ...code, [HARNESS]: harnessSource(Object.keys(code)) }, entry: HARNESS },
      knobs: { maxSteps: limits.steps, maxMs: limits.ms, budgetPerAction: true },
      actions: [],
    };
    const deadline = Date.now() + limits.ms;
    const results = [];
    try {
      await engine.start(record);
      const startEvents = engine.events();
      const startFail = startEvents.find((e) => e.kind === 'limit.hit' || e.kind === 'error');
      const call = async (module, exportName, args = []) => {
        if (startFail) throw new LabCodeError(startFail.kind === 'limit.hit' ? 'limit' : 'error');
        // once a limit has stopped the code, it stays stopped for this variant
        if (Date.now() > deadline || (engine.stopReason && engine.stopReason())) throw new LabCodeError('limit');
        const events = await engine.act({ type: 'call', module: `./${HARNESS}`, export: 'run', args: [module, exportName, JSON.stringify(args)] });
        if (events.some((e) => e.kind === 'limit.hit')) throw new LabCodeError('limit');
        const err = events.find((e) => e.kind === 'error');
        if (err) throw new LabCodeError('error', String(err.data?.name || 'Error'));
        let out;
        try {
          out = JSON.parse(String(returnValue(events)));
        } catch {
          throw new LabCodeError('error', 'Error');
        }
        if (!out.ok) throw new LabCodeError('error', out.e);
        return out.v;
      };
      for (const t of tests) {
        let r;
        try {
          r = await t.run({ call, variant, files });
        } catch (e) {
          if (e instanceof LabCodeError) r = { pass: false, message: e.kind === 'limit' ? 'eng.ui.lab.fail.limit' : 'eng.ui.lab.fail.error', values: e.kind === 'error' ? { error: e.message } : undefined };
          else throw e;
        }
        results.push({ test: t.id, pass: r && r.pass === true, message: r && r.message, values: r && r.values });
      }
    } finally {
      engine.stop();
    }
    return results;
  }

  async function judge(job) {
    const { lab: l, hidden } = lab(job.module);
    let jsrunMod;
    try {
      jsrunMod = await loadJsrun();
    } catch (e) {
      log('cannot load the engines', e.message);
      return { state: 'error', report: { passed: 0, total: 0, failures: [{ test: 'judge', message: 'eng.ui.lab.unavailable' }] } };
    }
    const total = l.hidden.variants;
    const failures = new Map();
    let passed = 0;
    for (let k = 0; k < total; k++) {
      const variant = hidden.variant(rngOf((job.seed + k) >>> 0));
      const results = await runVariant(job.files, l.limits, variant, hidden.tests, jsrunMod);
      if (results.every((r) => r.pass)) passed++;
      for (const r of results)
        if (!r.pass && !failures.has(r.test)) failures.set(r.test, { test: r.test, message: typeof r.message === 'string' && /^eng\.ui\.lab\.fail\./.test(r.message) ? r.message : 'eng.ui.lab.fail.other', ...(cleanValues(r.values) ? { values: cleanValues(r.values) } : {}) });
    }
    return { state: 'done', score: passed / total, report: { passed, total, failures: [...failures.values()] } };
  }

  async function pump() {
    if (running || !queue.length) {
      if (!running && !queue.length) {
        const w = idleWaiters;
        idleWaiters = [];
        w.forEach((f) => f());
      }
      return;
    }
    const job = queue.shift();
    running = job;
    try {
      await store.update(job.id, { state: 'running' });
      const out = await judge(job);
      await store.update(job.id, out);
    } catch (e) {
      log('judging failed', e && e.stack);
      await store.update(job.id, { state: 'error', report: { passed: 0, total: 0, failures: [{ test: 'judge', message: 'eng.ui.lab.unavailable' }] } }).catch(() => {});
    } finally {
      active.delete(job.user);
      running = null;
      setImmediate(pump);
    }
  }

  return {
    lab,
    store,
    /** → { status, body }: 202 queued, 409 busy, 400 unknown module or files over the limits */
    async submit(user, module, files) {
      const found = lab(module);
      if (!found) return { status: 400, body: { error: 'eng.ui.lab.unknown' } };
      const { lab: l, starterNames } = found;
      if (!files || typeof files !== 'object' || Array.isArray(files)) return { status: 400, body: { error: 'eng.ui.lab.files' } };
      const names = Object.keys(files);
      let bytes = 0;
      for (const n of names) {
        if (!starterNames.has(n) || typeof files[n] !== 'string') return { status: 400, body: { error: 'eng.ui.lab.files' } };
        bytes += Buffer.byteLength(files[n], 'utf8');
      }
      if (!names.length || names.length > l.limits.files || bytes > l.limits.bytes) return { status: 400, body: { error: 'eng.ui.lab.too-big' } };
      if (active.has(user)) return { status: 409, body: { error: 'eng.ui.lab.busy' } };
      active.add(user);
      const seed = crypto.randomInt(1, 2 ** 31 - 1);
      try {
        const id = await store.insert({ user, module, version: l.version, seed, state: 'queued', at: Date.now() });
        queue.push({ id, user, module, seed, files: Object.fromEntries(names.map((n) => [n, files[n]])) });
      } catch (e) {
        active.delete(user);
        throw e;
      }
      setImmediate(pump);
      return { status: 202, body: { state: 'queued' } };
    },
    async result(user, module) {
      if (!lab(module)) return { status: 400, body: { error: 'eng.ui.lab.unknown' } };
      const r = await store.latest(user, module);
      if (!r) return { status: 200, body: { state: 'none' } };
      const body = { state: r.state };
      if (r.score != null) body.score = r.score;
      if (r.report) body.report = r.report;
      return { status: 200, body };
    },
    /** resolves when nothing is queued or running (tests) */
    idle() {
      if (!running && !queue.length) return Promise.resolve();
      return new Promise((r) => idleWaiters.push(r));
    },
    queueLength: () => queue.length + (running ? 1 : 0),
  };
}

module.exports = { createJudge, rngOf, returnValue };
