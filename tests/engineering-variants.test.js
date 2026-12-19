'use strict';
/*
  Seeded variants (phase P33; docs/engineering/VALUE.md V2, CONTRACTS.md C6
  and C7):
  - the generator: the same seed always gives the same values, every value
    stays in its range, and adding a parameter never changes the others;
  - for every lesson with variants, 1,000 seeds each give a correct,
    solvable variant (one right option per question, no two options that
    read the same), the same seed gives the same variant, and the answers
    come from the engines, not from the text;
  - a variant that cannot be solved is refused and the next seed is tried;
  - on a real server: each check try gets its own variant, graded by that
    variant's own answers; the seed never names the account; a device's own
    seed is graded the same way when its learning joins an account;
  - the device store draws its own seeds and keeps them for that join.
*/
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const CONTENT = path.join(ROOT, 'content', 'engineering');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);

/** Every lesson folder under the course. */
function lessonDirs() {
  const out = [];
  for (const m of fs.readdirSync(CONTENT)) {
    if (!/^[0-9]{2}-/.test(m)) continue;
    for (const l of fs.readdirSync(path.join(CONTENT, m))) if (fs.existsSync(path.join(CONTENT, m, l, 'lesson.json'))) out.push(path.join(CONTENT, m, l));
  }
  return out;
}

async function lessonKit(dir) {
  const V = await imp('client/src/engineering/variants/variants.ts');
  const { parseBlocks } = await imp('client/src/engineering/lesson/blocks.ts');
  const { Sandbox } = await imp('client/src/engineering/engines/sandbox/engine.ts');
  const serverSource = fs.readFileSync(path.join(ROOT, 'client/src/engineering/engines/sandbox/server.js'), 'utf8');
  const lesson = JSON.parse(fs.readFileSync(path.join(dir, 'lesson.json'), 'utf8'));
  const blocks = parseBlocks(fs.readFileSync(path.join(dir, 'en.md'), 'utf8')).blocks;
  const module = fs.existsSync(path.join(dir, 'variants.ts')) ? await import(pathToFileURL(path.join(dir, 'variants.ts')).href) : {};
  const files = {};
  for (const f of [...lesson.code, ...(lesson.support ?? [])]) files[f] = fs.readFileSync(path.join(dir, f), 'utf8');
  const engines = { sandbox: (o) => Sandbox.app(o, { serverSource }) };
  const make = (seed, mod = module) => V.makeVariant({ params: lesson.params, questions: lesson.check, module: mod, blocks, engines, files, seed });
  return { V, lesson, blocks, module, files, engines, make };
}

test('the generator: one seed, one set of values, each in its range; a new parameter leaves the others alone', async () => {
  const V = await imp('client/src/engineering/variants/variants.ts');
  const params = { n: { int: [2, 5] }, item: { oneOf: ['book', 'pen', 'lamp'] } };
  const seen = { n: new Set(), item: new Set() };
  for (let i = 0; i < 500; i++) {
    const v = V.drawValues(params, `s${i}`);
    assert.deepEqual(V.drawValues(params, `s${i}`), v, 'the same seed draws the same values');
    assert.ok(Number.isInteger(v.n) && v.n >= 2 && v.n <= 5, `n=${v.n} is in [2, 5]`);
    assert.ok(params.item.oneOf.includes(v.item));
    seen.n.add(v.n);
    seen.item.add(v.item);
  }
  assert.equal(seen.n.size, 4, 'every n in the range turns up');
  assert.equal(seen.item.size, 3, 'every item turns up');
  // names are drawn in name order, so a parameter named later keeps the earlier ones' values
  const more = { ...params, zone: { int: [1, 9] } };
  for (let i = 0; i < 50; i++) {
    const a = V.drawValues(params, `t${i}`);
    const b = V.drawValues(more, `t${i}`);
    assert.equal(b.item, a.item);
    assert.equal(b.n, a.n);
  }
  assert.equal(V.fill('Pay {n} times for {item}, {missing}.', { n: 1234, item: 'a pen' }, 'en'), 'Pay 1,234 times for a pen, {missing}.');
  assert.equal(V.fill('{n}', { n: 1234 }, 'hi'), new Intl.NumberFormat('hi').format(1234), "numbers in the learner's own format");
  assert.deepEqual(V.namesIn('{a} and {b2} but not { c }'), ['a', 'b2']);
});

test('every lesson with variants: 1,000 seeds give correct, solvable variants, the same every time', async () => {
  const dirs = [];
  for (const dir of lessonDirs()) {
    const lesson = JSON.parse(fs.readFileSync(path.join(dir, 'lesson.json'), 'utf8'));
    if (lesson.params || lesson.check.some((q) => q.answer === 'variant')) dirs.push(dir);
  }
  assert.ok(dirs.length >= 1, 'the pilot lesson 02-01 has a seeded check (the phase converts it)');
  for (const dir of dirs) {
    const { lesson, blocks, make, V } = await lessonKit(dir);
    const counts = {};
    for (let i = 0; i < 1000; i++) {
      const v = await make(`test:${i}`);
      for (const q of lesson.check) {
        assert.ok(q.options.includes(v.answers[q.id]), `${lesson.id} ${q.id}: a right option for seed ${i}`);
        const texts = q.options.map((o) => V.fill(blocks[`${q.id}.${o}`], v.values).trim());
        assert.equal(new Set(texts).size, texts.length, `${lesson.id} ${q.id}: the options read differently for seed ${i}`);
        for (const t of [blocks[q.id], ...texts]) assert.doesNotMatch(V.fill(t, v.values), /\{[a-zA-Z][a-zA-Z0-9]*\}/, `${lesson.id} ${q.id}: every {name} is filled`);
      }
      const key = JSON.stringify(v.values);
      counts[key] = (counts[key] ?? 0) + 1;
      if (i < 25) assert.deepEqual(await make(`test:${i}`), v, `seed ${i} gives the same variant again`);
    }
    assert.ok(Object.keys(counts).length > 1, `${lesson.id}: the seeds give more than one variant`);
  }
});

test("02-01's c7: the answer is what the lesson's own server does, counted by the Sandbox", async () => {
  const { make, lesson } = await lessonKit(path.join(CONTENT, '02-http', '01-refresh-warning'));
  assert.equal(lesson.check.find((q) => q.id === 'c7').answer, 'variant');
  for (let i = 0; i < 40; i++) {
    const v = await make(`c7:${i}`);
    assert.equal(v.values.total, v.values.refreshes + 1);
    assert.equal(v.answers.c7, 'c', 'the payment plus each confirmed refresh is an order on the first shop');
  }
});

test('a variant with no right option, several, or two options that read the same is refused; the next seed is tried', async () => {
  const { make, module, V } = await lessonKit(path.join(CONTENT, '02-http', '01-refresh-warning'));
  await assert.rejects(make('x', { ...module, c7: () => ['a', 'c'] }), /several-right/);
  await assert.rejects(make('x', { ...module, c7: () => [] }), /none-right/);
  await assert.rejects(make('x', { ...module, c7: () => ['z'] }), /not-an-option/);
  // right only when refreshes is 4: some seeds are refused, and the variant comes from a later try of the same seed
  const picky = { ...module, c7: (v) => (v.refreshes === 4 ? ['c'] : []) };
  let moved = 0;
  for (let i = 0; i < 20; i++) {
    const v = await make(`p:${i}`, picky);
    assert.equal(v.values.refreshes, 4);
    if (v.seed !== `p:${i}`) {
      moved++;
      assert.match(v.seed, new RegExp(`^p:${i}#([1-9]|1[0-9])$`));
    }
  }
  assert.ok(moved > 0, 'some seeds were refused and moved on');
  // the same text twice
  const kit = await lessonKit(path.join(CONTENT, '02-http', '01-refresh-warning'));
  const same = await V.tryVariant({ params: kit.lesson.params, questions: kit.lesson.check, module, blocks: { ...kit.blocks, 'c7.a': '{refreshes}: one for each refresh.' }, engines: kit.engines, files: kit.files, seed: 's' }, 's');
  assert.equal(same.reason, 'same-text');
});

/** The page's own modules import through the "@/" alias (client/src) and read import.meta.env: resolve and fill them here as Vite does. */
let aliased = false;
function pageAlias() {
  if (aliased) return;
  aliased = true;
  const src = pathToFileURL(path.join(ROOT, 'client', 'src') + path.sep).href;
  require('node:module').register(
    `data:text/javascript,${encodeURIComponent(`export async function resolve(spec, ctx, next) {
      if (spec.startsWith('@/')) for (const ext of ['.ts', '.tsx', '/index.ts', '']) { try { return await next(${JSON.stringify(src)} + spec.slice(2) + ext, ctx) } catch {} }
      return next(spec, ctx)
    }
    export async function load(url, ctx, next) {
      const r = await next(url, ctx)
      // Vite fills import.meta.env; here it is empty
      if (url.startsWith(${JSON.stringify(src)}) && r.source && String(r.source).includes('import.meta.env')) return { ...r, source: String(r.source).replaceAll('import.meta.env', '({})') }
      return r
    }`)}`,
  );
}

test('the device store draws its own seed per try and keeps it with the answers', async () => {
  pageAlias();
  const { deviceStore } = await imp('client/src/pages/engineering/player/store.ts');
  const { lesson, make } = await lessonKit(path.join(CONTENT, '02-http', '01-refresh-warning'));
  const map = new Map();
  const storage = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: (k) => map.delete(k) };
  const store = deviceStore(storage);
  const first = await store.variant(lesson);
  assert.equal(first.n, 0);
  assert.match(first.seed, /^eng-check:02-01:v[0-9]+:d[0-9a-f]{16}:0$/);
  const v = await make(first.seed);
  const answers = Object.fromEntries(lesson.check.map((q) => [q.id, v.answers[q.id]]));
  const r = await store.check(lesson, answers, { n: first.n, seed: first.seed, answers: v.answers });
  assert.equal(r.correct, lesson.check.length, "graded by the variant's own answers");
  const second = await store.variant(lesson);
  assert.equal(second.n, 1);
  assert.notEqual(second.seed, first.seed);
  assert.equal(second.seed.split(':')[3], first.seed.split(':')[3], 'the same device id');
  const kept = JSON.parse(map.get('eng.progress')).lessons['02-01'].checks[0];
  assert.equal(kept.seed, first.seed, 'the seed is kept for the join');
});

// ---------------------------------------------------------------- on a real server

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-eng-variants-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
let serverLog = '';
const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: r.status, body: json };
};
const stamp = Date.now().toString(36).slice(-6);
async function register(username) {
  const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, email: `${username}@t.io`, password: 'secret123' }) });
  assert.equal(r.status, 200);
  return (r.headers.get('set-cookie') || '').split(';')[0];
}

/** Started when the server tests begin: an idle kept-alive connection from an early start would be closed by the time they run. */
let starting = null;
const startServer = () => (starting ??= (async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', ENG_CONTENT_DIR: CONTENT },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (serverLog += d));
  proc.stderr.on('data', (d) => (serverLog += d));
  for (let i = 0; i < 160; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {}
    if (proc.exitCode !== null) throw new Error(`server exited early: ${serverLog}`);
    await new Promise((r) => setTimeout(r, 250));
  }
})());
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('server: each try has its own variant, graded by its own answers; the seed never names the account', async () => {
  await startServer();
  const { make, lesson } = await lessonKit(path.join(CONTENT, '02-http', '01-refresh-warning'));
  const name = `var${stamp}`;
  const anon = await call('GET', '/api/engineering/lessons/02-01/variant').catch((e) => { throw new Error(serverLog.slice(-3000)) });
  assert.equal(anon.status, 401, 'signed-in members only');
  const me = await register(name);
  const v0 = (await call('GET', '/api/engineering/lessons/02-01/variant', me)).body;
  assert.equal(v0.n, 0);
  assert.ok(!v0.seed.includes(name), 'the seed holds a hash, not the username');
  const want = await make(v0.seed);
  assert.deepEqual(v0.values, want.values, 'the server draws what the page would');
  // right by this variant's answers
  const right = Object.fromEntries(lesson.check.map((q) => [q.id, want.answers[q.id]]));
  const r = await call('POST', '/api/engineering/lessons/02-01/check', me, { answers: right, variant: 0 });
  assert.equal(r.status, 200, serverLog);
  assert.equal(r.body.correct, lesson.check.length);
  assert.equal(r.body.reasons.c7.answer, want.answers.c7);
  // the next try is a new variant
  const v1 = (await call('GET', '/api/engineering/lessons/02-01/variant', me)).body;
  assert.equal(v1.n, 1);
  assert.notEqual(v1.seed, v0.seed);
  // an answer for a variant I have not reached yet is refused
  assert.equal((await call('POST', '/api/engineering/lessons/02-01/check', me, { answers: right, variant: 5 })).status, 400);
  assert.equal((await call('POST', '/api/engineering/lessons/02-01/check', me, { answers: right, variant: 'x' })).status, 400);
  // a wrong option for c7 is wrong
  const wrong = { ...right, c7: want.answers.c7 === 'a' ? 'b' : 'a' };
  const w = await call('POST', '/api/engineering/lessons/02-01/check', me, { answers: wrong, variant: 0 });
  assert.equal(w.body.reasons.c7.correct, false);
  assert.equal(w.body.correct, lesson.check.length - 1);
  // another learner's first variant has another seed
  const other = await register(`vao${stamp}`);
  const o0 = (await call('GET', '/api/engineering/lessons/02-01/variant', other)).body;
  assert.notEqual(o0.seed, v0.seed);
});

test("server: a device's own seed is graded by its own variant when the device's learning joins an account", async () => {
  await startServer();
  const { make, lesson } = await lessonKit(path.join(CONTENT, '02-http', '01-refresh-warning'));
  const me = await register(`vaj${stamp}`);
  const seed = `eng-check:02-01:v${lesson.version}:dfeed0123456789ab:0`;
  const v = await make(seed);
  const answers = Object.fromEntries(lesson.check.map((q) => [q.id, v.answers[q.id]]));
  const at = Date.now() - 60_000;
  const j = await call('POST', '/api/engineering/me/join', me, { lessons: { '02-01': { checks: [{ answers, at, seed }] } }, placement: {} });
  assert.equal(j.status, 200, serverLog);
  const p = (await call('GET', '/api/engineering/progress', me)).body;
  assert.equal(p.lessons['02-01'].check, 1, 'every answer right by the device variant');
  // a seed for another lesson grades the seeded question as not right
  const me2 = await register(`vak${stamp}`);
  await call('POST', '/api/engineering/me/join', me2, { lessons: { '02-01': { checks: [{ answers, at, seed: seed.replace('02-01', '02-02') }] } }, placement: {} });
  const p2 = (await call('GET', '/api/engineering/progress', me2)).body;
  assert.equal(p2.lessons['02-01'].check, (lesson.check.length - 1) / lesson.check.length);
});
