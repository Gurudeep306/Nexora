'use strict';
/*
  The code design view (P44, docs/engineering/phases/P44-code-design-view.md)
  drawn by Nexora Motion's `classes` kind, and the sequence view beside it,
  checked like every animation on the site (docs/engineering/VISUALS.md §6):
  at rest nothing overlaps and no line runs through a box; between pictures
  nothing passes through anything; over a run nothing moves; labels never sit
  on each other. At 880 and 330 px, in English and in the pseudo-language (40%
  longer): the parking lot in five languages at rest, every design check's
  picture, both change pictures, the parking run and the two-thread race
  (classes and sequence). Plus: the stored runs are current, the race is
  named in words, and the layout's grid keeps rows and columns.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const H = require('./helpers/motion-check.js');

const ROOT = path.join(__dirname, '..');
const src = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', rel)).href);
const DESIGN = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'design');
const RUNS = JSON.parse(fs.readFileSync(path.join(DESIGN, 'runs.json'), 'utf8'));
const catalogs = {
  en: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/en.json'), 'utf8')),
  pseudo: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/pseudo.json'), 'utf8')),
};
const WIDTHS = [880, 330];
const LANGS = ['parking-ts', 'parking-js', 'parking-py', 'parking-java', 'parking-cpp'];

function dirFiles(dir) {
  const out = {};
  (function walk(d, prefix) {
    for (const f of fs.readdirSync(d).sort()) {
      const full = path.join(d, f);
      if (fs.statSync(full).isDirectory()) walk(full, `${prefix}${f}/`);
      else if (!f.endsWith('.json')) out[prefix + f] = fs.readFileSync(full, 'utf8');
    }
  })(dir, '');
  return out;
}

let cache;
async function load() {
  if (cache) return cache;
  const [L, C, R, T, S, Q, Map, G, K] = await Promise.all([
    src('motion/layout.ts'),
    src('motion/choreo.ts'),
    src('motion/route.ts'),
    src('engineering/i18n/t.ts'),
    src('engineering/views/design/scene.ts'),
    src('engineering/views/design/sequence.ts'),
    src('engineering/engines/map/core/map.ts'),
    import(pathToFileURL(path.join(__dirname, 'helpers', 'map-grammars.mjs')).href),
    src('engineering/design/smells.ts'),
  ]);
  const grammars = await G.nodeGrammars();
  const design = async (files) => (await Map.ProjectMap.read({ files }, grammars)).design();
  const t = (lang) => T.createT({ lang, catalogs });
  cache = { mods: { L, C, R }, t, S, Q, K, design };
  return cache;
}

function check(mods, frames, name) {
  const problems = [];
  for (const w of WIDTHS) {
    const lays = H.layOut(mods, frames, w, { wrap: true, foresight: true });
    const n = `${name} @${w}`;
    problems.push(...H.rest(mods, frames, w, n, { lays }), ...H.midframes(mods, frames, w, n, { lays }), ...H.stability(mods, frames, w, n, { lays }), ...H.labels(mods, frames, w, n, { lays }));
  }
  return problems;
}

test('the stored runs are current (node scripts/engineering/design-fixture.mjs)', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/engineering/design-fixture.mjs'), '--check'], { stdio: 'pipe' });
});

for (const lang of ['en', 'pseudo']) {
  test(`the parking lot in five languages, at rest (${lang}): clean at 880 and 330 px, both layouts`, async () => {
    const { mods, t, S, design } = await load();
    for (const name of LANGS) {
      const d = await design(dirFiles(path.join(DESIGN, name)));
      assert.ok(d.classes.length >= 4, `${name} has its classes`);
      for (const [g, grid] of [['simple', S.simpleGrid(d)], ['elk', await S.elkGrid(d)]]) {
        const { frames } = S.designFrame(d, grid, t(lang));
        assert.deepEqual(check(mods, frames, `${name} ${g}`), []);
        // every class is one card on the stage
        assert.equal(Object.values(frames[0].blocks).filter((b) => b.shape === 'card').length, d.classes.length);
      }
    }
  });

  test(`every design check's picture (${lang}): clean, and it lights what the finding names`, async () => {
    const { mods, t, S, K, design } = await load();
    let seen = 0;
    for (const dir of fs.readdirSync(path.join(DESIGN, 'checks')).sort()) {
      const d = await design(dirFiles(path.join(DESIGN, 'checks', dir)));
      const grid = await S.elkGrid(d);
      for (const f of K.checkDesign(d)) {
        const { frames, titles } = S.designFrame(d, grid, t(lang), { kind: 'finding', finding: f });
        assert.deepEqual(check(mods, frames, `${dir} ${f.check}`), []);
        assert.ok(titles[0], 'the picture is named');
        const lit = Object.values(frames[0].blocks).filter((b) => b.tone !== 'base').map((b) => b.id);
        const named = d.classes.find((c) => c.id === f.classes[0] || c.name === f.classes[0]);
        assert.ok(named, `${dir}: ${f.classes[0]} is a class`);
        assert.ok(lit.includes(S.classBlock(named.id)), `${dir}: ${f.classes[0]} is lit`);
        seen++;
      }
    }
    assert.ok(seen >= 6, `found ${seen} findings across the fixtures`);
  });

  test(`a change request, before and after, tangled and split (${lang}): clean, and the footprint is lit`, async () => {
    const { mods, t, S, K, design } = await load();
    for (const key of ['change', 'changeSplit']) {
      const before = { files: RUNS[key].before, design: await design(RUNS[key].before) };
      const after = { files: RUNS[key].after, design: await design(RUNS[key].after) };
      const fp = K.footprint(before, after);
      assert.ok(fp.classes.length >= 1);
      for (const side of [before, after]) {
        const { frames } = S.designFrame(side.design, await S.elkGrid(side.design), t(lang), { kind: 'change', footprint: fp });
        assert.deepEqual(check(mods, frames, `${key}`), []);
      }
    }
  });

  test(`the parking run and the race, classes and sequence (${lang}): clean over every step`, async () => {
    const { mods, t, S, Q, design } = await load();
    for (const key of ['parking', 'race']) {
      const { files, events, steps } = RUNS[key];
      const d = await design(files);
      const live = S.liveFrames(d, await S.elkGrid(d), events, steps, t(lang));
      assert.equal(live.frames.length, steps.length);
      assert.deepEqual(check(mods, live.frames, `${key} live`), []);
      const seq = Q.sequenceFrames(events, steps, t(lang));
      assert.equal(seq.frames.length, steps.length);
      assert.deepEqual(check(mods, seq.frames, `${key} sequence`), []);
      // objects appear as object cards, never more than MAX_OBJECTS per class
      const last = live.frames[live.frames.length - 1];
      const objects = Object.values(last.blocks).filter((b) => b.id.startsWith('o:'));
      assert.ok(objects.length >= 1, `${key} draws its objects`);
    }
  });
}

test('the race is said in words, marked in the sequence and on the object', async () => {
  const { t, S, Q } = await load();
  const { events, steps } = RUNS.race;
  const en = t('en');
  const said = steps.flatMap((_, k) => S.stepList(events, steps, k, en).map((l) => l.text));
  const race = said.find((x) => x.startsWith('Lost update'));
  assert.ok(race, 'a step names the lost update');
  assert.match(race, /thread \d wrote count of Counter#1 as \d, working from \d, after thread \d had changed it/);
  const { actors, msgs } = Q.sequenceMessages(events, en);
  assert.ok(actors.includes('Counter#1'));
  assert.ok(msgs.some((m) => m.race && m.kind === 'return'), 'the call that lost the update is marked on its return');
  // the parking run has no race
  const p = RUNS.parking;
  assert.ok(!p.steps.flatMap((_, k) => S.stepList(p.events, p.steps, k, en).map((l) => l.text)).some((x) => x.startsWith('Lost update')));
});

test('the step list says only messages between objects, in order', async () => {
  const { t, S } = await load();
  const { events, steps } = RUNS.parking;
  for (let k = 0; k < steps.length; k++) {
    const lines = S.stepList(events, steps, k, t('en'));
    for (let i = 1; i < lines.length; i++) assert.ok(lines[i].seq >= lines[i - 1].seq);
    for (const l of lines) assert.ok(l.seq >= steps[k].from && l.seq <= steps[k].to);
  }
  assert.ok(S.designSteps(events).length >= 3);
});

test('the grid from a layout keeps rows by overlap and columns by gaps', async () => {
  const { S } = await load();
  const grid = S.gridFromPositions({
    a: { x: 0, y: 0, w: 120, h: 80 },
    b: { x: 300, y: 10, w: 120, h: 60 },
    c: { x: 0, y: 200, w: 120, h: 80 },
    d: { x: 310, y: 190, w: 120, h: 100 },
    e: { x: 150, y: 400, w: 120, h: 80 },
  });
  assert.equal(grid.a[1], grid.b[1], 'a and b share a row');
  assert.equal(grid.c[1], grid.d[1], 'c and d share a row');
  assert.ok(grid.c[1] > grid.a[1] && grid.e[1] > grid.c[1], 'rows go down');
  assert.equal(grid.a[0], grid.c[0], 'a and c share a column');
  assert.ok(grid.b[0] > grid.a[0]);
  const cells = new Set(Object.values(grid).map(([x, y]) => `${x},${y}`));
  assert.equal(cells.size, 5, 'no two classes share a cell');
});
