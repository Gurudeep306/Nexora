'use strict';
/*
  jsrun (phase P03, docs/engineering/ENGINES.md §5): JavaScript run in QuickJS
  with every step recorded.

  - The event-order library (tests/fixtures/engineering/event-order): programs
    whose order the ECMAScript and HTML standards fix print exactly what Node
    prints.
  - Steps, values, calls, awaits, timers and promises are recorded with the
    right source positions.
  - Limits stop runaway code; replay gives identical events; code cannot
    reach the page or the machine.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const ENG = path.join(ROOT, 'client', 'src', 'engineering');
const ORDER = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'event-order');
const host = () => import(pathToFileURL(path.join(ENG, 'engines', 'jsrun', 'host.ts')).href);

const record = (files, extra = {}) => ({
  engine: 'jsrun',
  engineVersion: '1.0.0',
  seed: extra.seed ?? 1,
  knobs: extra.knobs ?? {},
  actions: extra.actions ?? [],
  inputs: { entry: extra.entry ?? 'main.js', files: typeof files === 'string' ? { 'main.js': files } : files, ...(extra.inputs ?? {}) },
});

async function run(files, extra) {
  const { jsrun } = await host();
  const e = jsrun();
  await e.start(record(files, extra));
  for (const a of extra?.actions ?? []) await e.act(a);
  const events = e.events();
  e.stop();
  return events;
}
const printed = (events) => events.filter((x) => x.kind === 'console').map((x) => x.data.text);

test('the event-order library prints exactly what Node prints', async () => {
  const files = fs.readdirSync(ORDER).filter((f) => f.endsWith('.mjs')).sort();
  assert.ok(files.length >= 14);
  for (const f of files) {
    const src = fs.readFileSync(path.join(ORDER, f), 'utf8');
    const node = spawnSync(process.execPath, [path.join(ORDER, f)], { encoding: 'utf8' });
    assert.equal(node.status, 0, `${f} runs in Node`);
    const want = node.stdout.trimEnd().split('\n');
    const got = printed(await run(src));
    assert.deepEqual(got, want, `${f}: jsrun's order matches Node's`);
  }
});

test('every step, value and call is recorded at its own line', async () => {
  const src = "let a = [3, 1, 2]\nlet swaps = 0\nfunction sort(xs) {\n  for (let i = 0; i < xs.length; i++)\n    for (let j = 0; j + 1 < xs.length - i; j++)\n      if (xs[j] > xs[j + 1]) { const t = xs[j]; xs[j] = xs[j + 1]; xs[j + 1] = t; swaps++ }\n  return xs\n}\nconsole.log(sort(a).join(','), swaps)\n";
  const ev = await run(src);
  assert.deepEqual(printed(ev), ['1,2,3 2']);
  const lines = ev.filter((x) => x.kind === 'code.line').map((x) => x.at.line);
  assert.equal(lines[0], 1);
  assert.ok(lines.includes(6));
  const swapsSet = ev.filter((x) => x.kind === 'var.set' && x.data.name === 'swaps').map((x) => x.data.value);
  assert.deepEqual(swapsSet, [0, 1, 2], 'swaps++ records the new value');
  const enter = ev.find((x) => x.kind === 'call.enter');
  const exit = ev.find((x) => x.kind === 'call.exit');
  assert.equal(enter.data.fn, 'sort');
  assert.equal(enter.at.line, 3);
  assert.equal(exit.cause.event, enter.seq, 'an exit points back to its entry');
  const ret = ev.find((x) => x.kind === 'var.set' && x.data.name === 'return');
  assert.deepEqual(ret.data.value, { t: 'array', length: 3, items: [1, 2, 3] });
  // seq numbers are 0, 1, 2… and time never goes back
  ev.forEach((x, i) => assert.equal(x.seq, i));
  for (let i = 1; i < ev.length; i++) assert.ok(ev[i].t >= ev[i - 1].t);
});

test('values are captured, never read again (a getter runs once)', async () => {
  const src = "let reads = 0\nconst o = { get v() { reads++; return 5 } }\nlet x = o.v\nx += 1\nconsole.log(x, reads)\n";
  const ev = await run(src);
  assert.deepEqual(printed(ev), ['6 1']);
  assert.deepEqual(ev.filter((x) => x.kind === 'var.set' && x.data.name === 'x').map((x) => x.data.value), [5, 6]);
});

test('awaits leave the stack and come back; timers and microtasks are recorded', async () => {
  const src = "async function f() { await null; return 1 }\nf()\nsetTimeout(() => {}, 25)\nqueueMicrotask(() => {})\n";
  const ev = await run(src);
  const kinds = ev.map((x) => x.kind);
  for (const k of ['await.suspend', 'await.resume', 'timer.set', 'task.queue', 'task.run', 'microtask.queue', 'microtask.run']) assert.ok(kinds.includes(k), `${k} is recorded`);
  const suspend = ev.find((x) => x.kind === 'await.suspend');
  const resume = ev.find((x) => x.kind === 'await.resume');
  assert.equal(resume.cause.event, suspend.seq);
  assert.ok(kinds.indexOf('await.resume') < kinds.indexOf('task.run'), 'the await resumes before the timer task');
  const timer = ev.find((x) => x.kind === 'timer.set');
  assert.deepEqual(timer.data, { timer: 1, delay: 25, due: 25000, repeat: false });
  const run1 = ev.find((x) => x.kind === 'task.run');
  assert.equal(run1.t, 25000, 'the task runs at 25 ms of simulated time');
});

test('new Promise in learner code records its state, and its waiting callbacks are queued when it settles', async () => {
  const src = "let done\nconst p = new Promise((r) => { done = r })\np.then((v) => v)\ndone(7)\n";
  const ev = await run(src);
  const states = ev.filter((x) => x.kind === 'promise.state').map((x) => x.data.state);
  assert.deepEqual(states, ['pending', 'fulfilled']);
  const settle = ev.findIndex((x) => x.kind === 'promise.state' && x.data.state === 'fulfilled');
  assert.equal(ev[settle + 1].kind, 'microtask.queue');
  assert.equal(ev[settle + 1].data.source, 'reaction');
});

test('the files of a project import each other; nexora:* modules are served; anything else is refused', async () => {
  const ev = await run({ 'main.js': "import { greet } from './lib/greet.js'\nimport { host } from 'nexora:demo'\nconsole.log(greet('Asha'), host)\n", 'lib/greet.js': "import { prefix } from './words.js'\nexport const greet = (n) => prefix + n\n", 'lib/words.js': "export const prefix = 'Hello, '\n" }, { inputs: { hostModules: { 'nexora:demo': "export const host = 'from the host'" } } });
  assert.deepEqual(printed(ev), ['Hello, Asha from the host']);
  assert.ok(ev.some((x) => x.kind === 'code.line' && x.at.file === 'lib/words.js'), 'imported files are recorded with their own names');
  const refused = await run("import fs from 'fs'\nconsole.log('never')\n");
  const err = refused.find((x) => x.kind === 'error');
  assert.ok(err, 'importing fs fails');
  assert.match(err.data.message, /not available/);
  assert.deepEqual(printed(refused), []);
});

test('code cannot reach the page or the machine', async () => {
  for (const probe of ['window.alert(1)', 'document.title', "fetch('https://example.com')", 'new XMLHttpRequest()', "localStorage.setItem('a', 1)", 'process.exit(1)', "require('fs')"]) {
    const ev = await run(`${probe}\n`);
    const err = ev.find((x) => x.kind === 'error');
    assert.ok(err, `${probe} is refused`);
    assert.equal(err.data.name, 'ReferenceError', `${probe}: ${err.data.message}`);
  }
});

test('limits stop runaway code: steps, an endless interval, time, and deep recursion', async () => {
  const loop = await run('let i = 0\nwhile (true) { i++ }\n', { knobs: { maxSteps: 5000 } });
  const hit = loop.find((x) => x.kind === 'limit.hit');
  assert.equal(hit.data.limit, 'steps');
  assert.ok(loop.filter((x) => x.kind === 'code.line').length <= 5001);
  // an empty endless loop still counts steps, so the step limit stops it deterministically
  const empty = await run('for (;;) {}\n', { knobs: { maxSteps: 3000 } });
  assert.equal(empty.find((x) => x.kind === 'limit.hit').data.limit, 'steps');
  // with no step limit to speak of, the time limit stops it; a learner's try/catch cannot swallow the stop
  const caught = await run("try { for (;;) {} } catch (e) { console.log('caught') }\n", { knobs: { maxMs: 200, maxSteps: 1e12 } });
  assert.equal(caught.find((x) => x.kind === 'limit.hit').data.limit, 'time');
  assert.deepEqual(printed(caught), []);
  const forever = await run('setInterval(() => { let x = 1 }, 1)\n', { knobs: { maxSteps: 2000 } });
  assert.equal(forever.find((x) => x.kind === 'limit.hit').data.limit, 'steps');
  const deep = await run('function down(n) { return down(n + 1) }\ndown(0)\n', { knobs: { maxSteps: 1e7, maxMs: 20000 } });
  const err = deep.find((x) => x.kind === 'error');
  assert.ok(err, 'deep recursion ends in an error, not a crash of the host');
  assert.match(`${err.data.name}: ${err.data.message}`, /stack|InternalError|RangeError/i);
});

test('the same record replays to identical events; Math.random and Date follow the seed and the virtual clock', async () => {
  const { jsrun } = await host();
  const { canonical } = await import(pathToFileURL(path.join(ENG, 'engines', 'core', 'canonical.ts')).href);
  const src = "const xs = [1, 2, 3].map(() => Math.random())\nsetTimeout(() => console.log(new Date().toISOString(), Date.now()), 1500)\nconsole.log(xs.join(' '))\n";
  const rec = record(src, { seed: 42 });
  const a = await run(src, { seed: 42 });
  const b = await jsrun().replay(rec);
  assert.equal(canonical(b), canonical(a));
  const c = await run(src, { seed: 43 });
  assert.notEqual(printed(c)[0], printed(a)[0], 'another seed gives other numbers');
  assert.equal(printed(a)[1], '2026-01-01T00:00:01.500Z 1767225601500');
  // Dates are UTC on every device
  const tz = await run("const d = new Date(Date.UTC(2026, 0, 2, 23, 30))\nconsole.log(d.getHours(), d.getTimezoneOffset(), d.getDate())\n");
  assert.deepEqual(printed(tz), ['23 0 2']);
});

test('actions call an exported function as a new task, and its events come back', async () => {
  const { jsrun } = await host();
  const e = jsrun();
  const batches = [];
  const e2 = jsrun({ onEvents: (b) => batches.push(b.length) });
  const rec = record({ 'main.js': 'export let total = 0\nexport function add(n) { total += n; console.log(total); return total }\n' });
  await e.start(rec);
  const first = await e.act({ type: 'call', module: 'main.js', export: 'add', args: [5] });
  const second = await e.act({ type: 'call', module: 'main.js', export: 'add', args: [2] });
  assert.deepEqual(printed(first), ['5']);
  assert.deepEqual(printed(second), ['7']);
  assert.ok(first.every((x) => x.action === 1) && second.every((x) => x.action === 2));
  assert.ok(first.some((x) => x.kind === 'task.run' && x.data.source === 'host'));
  e.stop();
  await e2.start(rec);
  e2.stop();
  assert.ok(batches.length >= 1, 'events arrive in batches through onEvents');
});

test('a syntax error is reported at its line, before anything runs', async () => {
  const ev = await run({ 'main.js': "console.log('a')\nlet x = ;\n" });
  assert.deepEqual(printed(ev), []);
  const err = ev.find((x) => x.kind === 'error');
  assert.equal(err.data.name, 'SyntaxError');
  assert.deepEqual([err.at.file, err.at.line], ['main.js', 2]);
  const reserved = await run('let __nxs = 1\n');
  assert.match(reserved.find((x) => x.kind === 'error').data.message, /reserved/);
});

test('instrumentation keeps directives first, function names and strictness', async () => {
  const { instrument } = await import(pathToFileURL(path.join(ENG, 'engines', 'jsrun', 'core', 'instrument.ts')).href);
  const out = instrument("'use strict'\nfunction f() { 'use strict'; return 1 }\nconst g = () => 2\n", { file: 'a.js', module: false });
  assert.match(out.code, /^'use strict';\nfunction f\(\)/, 'the directive stays first');
  assert.match(out.code, /function f\(\) \{\n  'use strict';\n  const __nxc/, "a function's directive stays first");
  assert.match(out.code, /const g = \(\) => \{/, 'an arrow assigned to a name is not wrapped (it keeps its name)');
  const ev = await run("const g = () => 2\nconst h = function () {}\nconsole.log(g.name, h.name)\n");
  assert.deepEqual(printed(ev), ['g h']);
  // module code is strict: assigning an undeclared name throws
  const strict = await run('undeclared = 1\n');
  assert.equal(strict.find((x) => x.kind === 'error').data.name, 'ReferenceError');
});

test('JsRun.start runs through the Worker protocol: batches in order, the same events, actions, and stop', async () => {
  const { JsRun } = await import(pathToFileURL(path.join(ENG, 'engines', 'jsrun', 'client.ts')).href);
  const { serveJsRun } = await import(pathToFileURL(path.join(ENG, 'engines', 'jsrun', 'worker-main.ts')).href);
  // An in-process stand-in for a Worker: messages cross asynchronously, as they do between threads.
  const fakeWorker = () => {
    const w = { onmessage: null, terminated: false, terminate() { this.terminated = true; } };
    const handle = serveJsRun({ post: (m) => setImmediate(() => !w.terminated && w.onmessage?.({ data: structuredClone(m) })) });
    let chain = Promise.resolve();
    // a terminated Worker runs nothing more, as a real one is killed at once
    w.postMessage = (m) => { chain = chain.then(() => (w.terminated ? undefined : handle(structuredClone(m)))); };
    return w;
  };
  const src = "export let n = 0\nexport function bump() { n++; console.log('n', n) }\nfor (let i = 0; i < 3000; i++) { n = i }\nconsole.log('ready')\n";
  const run = JsRun.start({ files: { 'main.js': src }, entry: 'main.js' }, fakeWorker);
  const batches = [];
  for await (const b of run.batches()) batches.push(b);
  const all = await run.done;
  assert.ok(batches.length > 1, 'a long run arrives in several batches');
  assert.deepEqual(batches.flat().map((e) => e.seq), all.map((e) => e.seq));
  all.forEach((e, i) => assert.equal(e.seq, i));
  // the Worker gives exactly the events the engine gives directly
  const direct = await run.record && (await host()).jsrun();
  await direct.start(run.record);
  const { canonical } = await import(pathToFileURL(path.join(ENG, 'engines', 'core', 'canonical.ts')).href);
  assert.equal(canonical(all), canonical(direct.events()));
  direct.stop();
  const acted = await run.act({ type: 'call', module: 'main.js', export: 'bump', args: [] });
  assert.deepEqual(printed(acted), ['n 3000']);
  run.stop();
  // stop works even while code would run forever
  const endless = JsRun.start({ files: { 'main.js': 'for (;;) {}\n' }, entry: 'main.js', maxSteps: 1e9, maxMs: 60000 }, fakeWorker);
  endless.stop();
  const left = [];
  for await (const b of endless.batches()) left.push(b);
  assert.ok(true, 'batches() ends after stop()');
});
