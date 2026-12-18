'use strict';
/*
  Be the system (phase P40, docs/engineering/FEATURES.md 15): the learner plays
  one part while the rest runs for real.

  - Be the server: learner-built responses drive the Nexora Browser exactly as
    the Sandbox app's responses do (same events, apart from the role's own);
    a role-play run replays to identical events; anything out of turn is
    refused, never forked.
  - Be the balancer and the DNS server (sim): the run stops at each question;
    each choice is an action; a role-play replays exactly; choosing what the
    part's own policy would choose gives the part's own run.
  - Be the database's scheduler: the learner's order of statements decides who
    waits, and the run replays.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const ENG = path.join(ROOT, 'client', 'src', 'engineering');
const load = (f) => import(pathToFileURL(path.join(ENG, f)).href);
const FIXTURE = path.join(ROOT, 'tests/fixtures/engineering/content/02-http/01-refresh-warning');

async function storyDeps() {
  const { Sandbox } = await load('engines/sandbox/engine.ts');
  const serverSource = fs.readFileSync(path.join(ENG, 'engines/sandbox/server.js'), 'utf8');
  return { sandbox: (o) => Sandbox.app(o, { serverSource }) };
}

const ROLE_KINDS = new Set(['role.ask', 'role.answer', 'role.refuse']);
/** a run's browser events as the browser saw them: the role's own events left out; seq-based links and the learner mark dropped */
function asBrowserSaw(events, KINDS) {
  return events
    .filter((e) => KINDS[e.kind]?.engine === 'browser' && !ROLE_KINDS.has(e.kind))
    .map((e) => {
      const data = { ...e.data };
      if (e.kind === 'http.receive') delete data.by;
      return { kind: e.kind, t: e.t, data, rule: e.cause?.rule ?? null };
    });
}

test('be the server: the same answers from the learner drive the browser exactly as the Sandbox app does', async () => {
  const [{ playStory, storyRecord }, deps, { KINDS }] = await Promise.all([load('views/time/story.ts'), storyDeps(), load('engines/kinds.ts')]);
  const files = { 'server.js': fs.readFileSync(path.join(FIXTURE, 'code/server.js'), 'utf8') };
  const story = [{ type: 'navigate', url: 'https://shop.example/cart' }, { type: 'submit', selector: '#pay' }, { type: 'reload' }, { type: 'answer', resend: true }];
  const app = await playStory(storyRecord({ files, entry: 'server.js', host: 'shop.example' }, story), deps);
  // what the app answered, in order
  const answers = app.events.filter((e) => e.kind === 'http.receive').map((e) => ({ type: 'respond', status: e.data.status, headers: e.data.headers, body: e.data.body }));
  assert.equal(answers.length, 3, 'the cart, the order and the order sent again');

  // the learner plays shop.example and gives the same answers, each right after its request
  const actions = [story[0], answers[0], story[1], answers[1], story[2], story[3], answers[2]];
  const learner = await playStory(storyRecord({ files: {}, entry: 'server.js', host: 'shop.example', played: true }, actions), deps);
  assert.equal(learner.asking, null, 'nothing is left waiting');
  assert.equal(learner.events.filter((e) => e.kind === 'role.ask').length, 3);
  assert.equal(learner.events.filter((e) => e.kind === 'role.answer').length, 3);
  assert.ok(learner.events.filter((e) => e.kind === 'http.receive').every((e) => e.data.by === 'learner'), 'each answer is marked as the learner\'s');
  assert.deepEqual(asBrowserSaw(learner.events, KINDS), asBrowserSaw(app.events, KINDS), 'the browser did exactly the same things');

  // replay: the same record gives the same events
  const again = await playStory(storyRecord({ files: {}, entry: 'server.js', host: 'shop.example', played: true }, actions), deps);
  assert.deepEqual(again.events, learner.events);
});

test('be the server: the browser takes cookies, redirects and the cache from the learner, as from any site', async () => {
  const { NexoraBrowser } = await load('engines/browser/core/browser.ts');
  const { preset, respondAction, hints, readRequest } = await load('roles/server.ts');
  const b = NexoraBrowser.create({ sites: {}, played: ['shop.example'] });
  let ev = await b.navigate('https://shop.example/login');
  assert.equal(ev.at(-1).kind, 'role.ask', 'the action stops at the learner\'s question');
  assert.equal(b.state().asking.url, 'https://shop.example/login');
  assert.equal(readRequest(b.state().asking).path, '/login');

  // a cookie and a redirect, in one answer
  const d = preset('cookie');
  d.status = 303;
  d.headers.push(['Location', '/home']);
  d.body = '';
  assert.deepEqual(hints(d, b.state().asking), [], 'a complete redirect needs no hint');
  ev = await b.engine.act(respondAction(d));
  assert.ok(ev.some((e) => e.kind === 'cookie.set' && e.data.name === 'sid'), 'the cookie is stored');
  assert.ok(ev.some((e) => e.kind === 'redirect.follow' && e.data.to === 'https://shop.example/home' && e.data.nextMethod === 'GET'));
  assert.equal(ev.at(-1).kind, 'role.ask', 'the redirect is a new request to the learner');
  assert.deepEqual(readRequest(b.state().asking).cookies, [['sid', '1']], 'and it carries the cookie');

  ev = await b.engine.act(respondAction(preset('cache')));
  assert.ok(ev.some((e) => e.kind === 'cache.store' && e.data.stored));
  assert.ok(ev.some((e) => e.kind === 'page.load' && e.data.url === 'https://shop.example/home'));
  assert.equal(b.state().asking, null);

  // a fresh cached page is not asked for again
  ev = await b.navigate('https://shop.example/home');
  assert.ok(ev.some((e) => e.kind === 'cache.hit'));
  assert.ok(!ev.some((e) => e.kind === 'role.ask'), 'the cache answered; the learner is not asked');
});

test('be the server: out-of-turn actions and bad answers are refused, and the run never forks', async () => {
  const { NexoraBrowser } = await load('engines/browser/core/browser.ts');
  const { hints } = await load('roles/server.ts');
  const b = NexoraBrowser.create({ sites: {}, played: ['shop.example'] });
  let ev = await b.respond(200, [], 'x');
  assert.deepEqual(ev.map((e) => [e.kind, e.data.reason]), [['role.refuse', 'nothingAsked']]);
  await b.navigate('https://shop.example/');
  ev = await b.navigate('https://shop.example/other');
  assert.deepEqual(ev.map((e) => [e.kind, e.data.reason]), [['role.refuse', 'answerFirst']], 'a new navigation waits for the answer');
  ev = await b.respond(999);
  assert.equal(ev[0].data.reason, 'badStatus');
  assert.equal(ev[0].cause.rule, 'http-status-range');
  ev = await b.respond(200, [['Bad Name', 'x']]);
  assert.equal(ev[0].data.reason, 'badHeader');
  assert.equal(b.state().asking.url, 'https://shop.example/', 'still the same question');
  ev = await b.respond(404, [], 'gone');
  assert.ok(ev.some((e) => e.kind === 'page.load' && e.data.status === 404), 'a 404 page loads like any page');
  assert.deepEqual(hints({ status: 302, headers: [], body: 'x' }, null), ['eng.ui.role.hint.location', 'eng.ui.role.hint.type']);
  assert.deepEqual(hints({ status: 204, headers: [['Content-Type', 'text/plain']], body: 'x' }, null), ['eng.ui.role.hint.no-body']);

  // the engine as a plain Engine: its record replays to the same events
  const { nexoraBrowser } = await load('engines/browser/core/browser.ts');
  const e2 = nexoraBrowser({ sites: {}, played: ['shop.example'] });
  const actions = [
    { type: 'respond', status: 200, headers: [], body: 'x' },
    { type: 'navigate', url: 'https://shop.example/' },
    { type: 'navigate', url: 'https://shop.example/other' },
    { type: 'respond', status: 999, headers: [], body: '' },
    { type: 'respond', status: 200, headers: [['Bad Name', 'x']], body: '' },
    { type: 'respond', status: 404, headers: [], body: 'gone' },
  ];
  const replayed = await e2.replay({ ...b.record(), actions });
  assert.deepEqual(replayed, b.engine.events());
});

const DESIGN = {
  parts: [
    { id: 'users', kind: 'client', target: 'lb', dns: 'dns', load: { type: 'interval', intervalUs: 100_000 } },
    { id: 'dns', kind: 'dns', lookupUs: { const: 5_000 }, ttlUs: 1_000_000 },
    { id: 'lb', kind: 'lb', targets: ['a', 'b'], policy: 'round-robin' },
    { id: 'a', kind: 'server', workers: 1, serviceUs: { const: 150_000 } },
    { id: 'b', kind: 'server', workers: 1, serviceUs: { const: 150_000 } },
  ],
};

test('be the balancer: each request waits for the learner; the same choices replay; the policy\'s choices give the policy\'s run', async () => {
  const { playSystem } = await load('roles/system.ts');
  const { simEngine } = await load('engines/sim/core/engine.ts');
  const role = await playSystem({ design: DESIGN, played: ['lb'], until: 1_000_000 });
  let q = role.asking();
  assert.equal(q.role, 'lb');
  assert.deepEqual(q.targets.map((x) => x.id), ['a', 'b']);
  // the learner plays round robin by hand
  let n = 0;
  while ((q = role.asking())) await role.choose({ target: ['a', 'b'][n++ % 2] });
  assert.ok(n >= 9, `${n} requests routed by hand`);
  const report = role.events().find((e) => e.kind === 'sim.report');
  assert.ok(report, 'the run ends with its report');

  // the same design without a learner, the balancer deciding by itself
  const auto = simEngine();
  const evAuto = await auto.replay({ engine: 'sim', engineVersion: '1.1.0', seed: 1, inputs: { kind: 'system', design: DESIGN }, knobs: {}, actions: [{ type: 'run', until: 1_000_000 }] });
  const strip = (evs) => evs.filter((e) => e.kind.startsWith('sim.') && !['sim.ask', 'sim.choice', 'sim.refuse'].includes(e.kind)).map((e) => ({ kind: e.kind, t: e.t, data: e.data }));
  assert.deepEqual(strip(role.events()), strip(evAuto), 'choosing what round robin would choose is round robin');

  // replay of the role-play record
  const again = await simEngine().replay(role.record());
  assert.deepEqual(again, role.events());

  // all on one server: requests queue behind each other, and the report says so
  const lop = await playSystem({ design: DESIGN, played: ['lb'], until: 1_000_000 });
  while (lop.asking()) await lop.choose({ target: 'a' });
  const r1 = lop.events().find((e) => e.kind === 'sim.report').data;
  assert.ok(r1.latencyUs.p95 > report.data.latencyUs.p95, 'one server for everything: slower');
  assert.equal(r1.parts.b.served, 0);

  // a refused choice changes nothing
  const r = await playSystem({ design: DESIGN, played: ['lb'], until: 1_000_000 });
  const ev = await r.choose({ target: 'nope' });
  assert.deepEqual(ev.map((e) => [e.kind, e.data.reason]), [['sim.refuse', 'badChoice']]);
  // "let it decide" finishes the run with the part's own policy
  await r.auto();
  assert.equal(r.asking(), null);
  assert.deepEqual(strip(r.events()), strip(evAuto));
});

test('be the DNS server: the TTL the learner gives decides how often users ask again', async () => {
  const { playSystem, secondsToUs } = await load('roles/system.ts');
  const run = async (ttl) => {
    const role = await playSystem({ design: DESIGN, played: ['dns'], until: 2_000_000 });
    let asked = 0;
    while (role.asking()) {
      asked++;
      await role.choose({ ttlUs: secondsToUs(ttl) });
    }
    return asked;
  };
  const short = await run(0.25);
  const long = await run(5);
  assert.equal(long, 1, 'a long TTL: asked once, then the answer is kept');
  assert.ok(short >= 6, `a short TTL: asked again and again (${short})`);
});

test('played parts must be a balancer or a DNS server', async () => {
  const { playSystem } = await load('roles/system.ts');
  await assert.rejects(playSystem({ design: DESIGN, played: ['a'], until: 1000 }), /cannot be played/);
});

test('be the database: the learner\'s order of statements decides who waits, and the run replays', async () => {
  const { playSchedule } = await load('roles/database.ts');
  const { nexoraDB } = await load('engines/db/core/engine.ts');
  const setup = 'CREATE TABLE seats (id INT PRIMARY KEY, left_ INT); INSERT INTO seats VALUES (1, 1);';
  const sessions = {
    1: ['BEGIN', 'UPDATE seats SET left_ = left_ - 1 WHERE id = 1', 'COMMIT'],
    2: ['BEGIN', 'UPDATE seats SET left_ = left_ - 1 WHERE id = 1', 'COMMIT'],
  };
  const role = await playSchedule({ setup, sessions });
  await role.step(1);
  await role.step(2);
  await role.step(1);
  let ev = await role.step(2);
  assert.ok(ev.some((e) => e.kind === 'db.lock.wait'), 'the second writer waits for the first');
  assert.deepEqual(role.state().waiting, [2]);
  assert.deepEqual(await role.step(2), [], 'a waiting session cannot go on');
  ev = await role.step(1);
  assert.ok(ev.some((e) => e.kind === 'db.lock.grant'), 'the first commits; the second goes on');
  assert.deepEqual(role.state().waiting, []);
  await role.step(2);
  assert.ok(role.state().done);
  const again = await nexoraDB().replay(role.record());
  assert.deepEqual(again, role.events());
});
