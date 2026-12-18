'use strict';
/*
  The code design view, static part (phase P44, docs/engineering/ENGINES.md §8).

  One parking-lot design is written in each language the map reads
  (TypeScript, JavaScript, Python, Java, C++). Each project's expected.json
  holds the answer checked by hand against its source: every class and its
  kind, fields (visibility, type, one-or-many), methods, and every extends /
  implements / has / uses with the line that shows it.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const PROJECTS = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'design');
const MAP = path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'map', 'core', 'map.ts');
const grammars = () => import(pathToFileURL(path.join(__dirname, 'helpers', 'map-grammars.mjs')).href).then((m) => m.nodeGrammars());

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

/** the design in the answer file's shape: names, kinds and lines a person can check against the source */
function shape(d) {
  const name = (id) => id.split('#')[1];
  const mark = (v) => (v === 'private' ? '-' : v === 'protected' ? '#' : v === 'package' ? '~' : '+');
  const classes = {};
  for (const c of d.classes) classes[c.name] = {
    kind: c.kind, file: c.file, line: c.line,
    ...(c.bases.length ? { bases: c.bases } : {}),
    fields: c.fields.map((f) => `${mark(f.visibility)}${f.static ? 'static ' : ''}${f.name}${f.many ? '*' : ''}: ${f.type ?? '?'}`),
    methods: c.methods.map((m) => `${mark(m.visibility)}${m.static ? 'static ' : ''}${m.abstract ? 'abstract ' : ''}${m.name}`),
  };
  const relations = d.relations.map((r) => `${name(r.from)} ${r.kind}${r.many ? '*' : ''} ${name(r.to)}${r.via ? ` via ${r.via}` : ''} @${r.line}`);
  return { classes, relations };
}

for (const project of ['parking-ts', 'parking-js', 'parking-py', 'parking-java', 'parking-cpp']) {
  test(`design of ${project} equals the hand-checked answer`, async () => {
    const { ProjectMap } = await import(pathToFileURL(MAP).href);
    const map = await ProjectMap.read({ files: projectFiles(project) }, grammars());
    const want = JSON.parse(fs.readFileSync(path.join(PROJECTS, project, 'expected.json'), 'utf8'));
    assert.deepEqual(shape(map.design()), want);
  });
}

test('the same design reads the same in every typed language', async () => {
  const { ProjectMap } = await import(pathToFileURL(MAP).href);
  const core = (d) => d.relations
    .map((r) => [r.from, r.to].map((id) => id.split('#')[1]).join(` ${r.kind === 'extends' || r.kind === 'implements' ? 'is-a' : r.kind} `))
    .filter((s) => !/ uses /.test(s)).sort();
  const seen = {};
  for (const p of ['parking-ts', 'parking-java', 'parking-cpp', 'parking-py']) seen[p] = core((await ProjectMap.read({ files: projectFiles(p) }, grammars())).design());
  // the structure every typed version shares: who is a kind of what, and who holds whom
  for (const must of ['Car is-a Vehicle', 'Truck is-a Vehicle', 'ParkingLot has Slot', 'ParkingLot has Ticket', 'ParkingLot has PricingPolicy', 'Ticket has Slot', 'Slot has Vehicle'])
    for (const [p, rels] of Object.entries(seen)) assert.ok(rels.includes(must), `${p} misses ${must}`);
});

test('a C++ body written in the .cpp joins the method its header declares', async () => {
  const { ProjectMap } = await import(pathToFileURL(MAP).href);
  const d = (await ProjectMap.read({ files: projectFiles('parking-cpp') }, grammars())).design();
  const lot = d.classes.find((c) => c.name === 'ParkingLot');
  const leave = lot.methods.find((m) => m.name === 'leave');
  assert.deepEqual(leave.reads, ['open_', 'pricing_']);
  assert.deepEqual(leave.body, { file: 'src/lot.cpp', line: 17, endLine: 23 });
  assert.deepEqual(lot.methods.find((m) => m.kind === 'constructor').writes, ['pricing_']);
  const slot = d.classes.find((c) => c.name === 'Slot');
  assert.equal(slot.fields.find((f) => f.name === 'holds').readonly, undefined, 'a pointer to const is not itself const');
});
