'use strict';
/*
  The Project map's view (P11, docs/engineering/UX.md §4) drawn by Nexora
  Motion's `filemap`, checked like every animation on the site
  (docs/engineering/VISUALS.md §6): at rest nothing overlaps and no line runs
  through a box; between pictures nothing passes through anything; over a run
  nothing moves (every file is in every picture, only colours change); labels
  never sit on each other. At 880 and 330 px, in English and in the
  pseudo-language (40% longer), on the four fixture projects (the map at rest
  and "What breaks if I change this?" for every file) and on the shop's real
  live path. Plus: the stored shop run is current, and the pictures say what
  the hops say.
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
const PROJECTS = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'projects');
const catalogs = {
  en: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/en.json'), 'utf8')),
  pseudo: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/pseudo.json'), 'utf8')),
};
const WIDTHS = [880, 330];
const NAMES = ['shop', 'notes-ts', 'cjs-api', 'flask-py'];

function projectFiles(name) {
  const out = {};
  (function walk(dir, prefix) {
    for (const f of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, f);
      if (fs.statSync(full).isDirectory()) walk(full, `${prefix}${f}/`);
      else if (!f.endsWith('.json')) out[prefix + f] = fs.readFileSync(full, 'utf8');
    }
  })(path.join(PROJECTS, name), '');
  return out;
}

let cache;
async function load() {
  if (cache) return cache;
  const [L, C, R, T, V, Map, G] = await Promise.all([
    src('motion/layout.ts'),
    src('motion/choreo.ts'),
    src('motion/route.ts'),
    src('engineering/i18n/t.ts'),
    src('engineering/views/map/map.ts'),
    src('engineering/engines/map/core/map.ts'),
    import(pathToFileURL(path.join(__dirname, 'helpers', 'map-grammars.mjs')).href),
  ]);
  const grammars = await G.nodeGrammars();
  const maps = {};
  for (const name of NAMES) maps[name] = await Map.ProjectMap.read({ files: projectFiles(name) }, grammars);
  const t = (lang) => T.createT({ lang, catalogs });
  cache = { mods: { L, C, R }, t, V, Map, maps, grammars };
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

test('the stored shop run is current (node scripts/engineering/map-fixture.mjs)', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/engineering/map-fixture.mjs'), '--check'], { stdio: 'pipe' });
});

for (const lang of ['en', 'pseudo'])
  test(`every fixture project's map, at rest and for "What breaks" on each file (${lang}): clean at 880 and 330 px`, async () => {
    const { mods, t, V, maps } = await load();
    const tr = t(lang);
    const problems = [];
    for (const name of NAMES) {
      const map = maps[name];
      problems.push(...check(mods, V.flowFrames(map, [], tr).frames, `${name} at rest ${lang}`));
      for (const f of map.files) problems.push(...check(mods, V.impactFrame(map, map.impact(f.path), tr).frames, `${name} impact ${f.path} ${lang}`));
    }
    assert.deepEqual(problems.slice(0, 12), [], `${problems.length} problems`);
  });

for (const lang of ['en', 'pseudo'])
  test(`the shop's live path (${lang}): clean at rest, mid-move and over the run`, async () => {
    const { mods, t, V, Map, grammars } = await load();
    const run = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/engineering/events/shop-map.json'), 'utf8'));
    const map = await Map.ProjectMap.read({ files: run.files }, grammars);
    const { frames } = V.flowFrames(map, map.flow(run.events).hops, t(lang));
    const problems = check(mods, frames, `shop flow ${lang}`);
    assert.deepEqual(problems.slice(0, 12), [], `${problems.length} problems`);
  });

test('the pictures say what the map says: files in their bands, imports quiet, the hop lit with its number', async () => {
  const { t, V, Map, maps, grammars } = await load();
  const tr = t('en');
  const shop = maps.shop;
  const [rest] = V.flowFrames(shop, [], tr).frames;
  const s = rest.structures[0];
  assert.equal(s.kind, 'filemap');
  for (const f of shop.files) assert.equal(s.place[V.fileBlock(f.path)], f.layer, `${f.path} in its band`);
  assert.equal(Object.keys(rest.links).length, shop.edges.length, 'one line per import');
  for (const l of Object.values(rest.links)) assert.equal(l.tone, 'muted');

  const run = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/engineering/events/shop-map.json'), 'utf8'));
  const map = await Map.ProjectMap.read({ files: run.files }, grammars);
  const hops = map.flow(run.events).hops;
  const { frames, titles } = V.flowFrames(map, hops, tr);
  assert.equal(frames.length, hops.length + 1, 'the map at rest, then one picture per hop');
  assert.equal(titles.length, frames.length);
  hops.forEach((h, i) => {
    const f = frames[i + 1];
    assert.equal(f.blocks[V.fileBlock(h.to.file)].tone, 'active', `hop ${h.n}: its file is lit`);
    assert.equal(titles[i + 1], V.hopTitle(h, tr));
    if (h.from && h.from.file !== h.to.file) {
      const line = Object.values(f.links).find((l) => l.from === V.fileBlock(h.from.file) && l.to === V.fileBlock(h.to.file));
      assert.ok(line, `hop ${h.n}: its line`);
      assert.equal(line.tone, 'active');
      assert.equal(line.label, String(h.n));
    }
  });

  // What breaks: the file is focused, everything that reaches it is at risk, nothing else is.
  const impact = shop.impact('lib/money.js');
  const [f] = V.impactFrame(shop, impact, tr).frames;
  const risk = new Set([...impact.direct, ...impact.indirect.map((x) => x.file)]);
  assert.ok(risk.size >= 2, 'money.js has dependents');
  for (const file of shop.files) {
    const tone = f.blocks[V.fileBlock(file.path)].tone;
    assert.equal(tone, file.path === 'lib/money.js' ? 'focus' : risk.has(file.path) ? 'warn' : 'base', file.path);
  }
});
