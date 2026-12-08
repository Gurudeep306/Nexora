// Dry run: every common data structure gets its own picture in every
// language students use — the same small program (a stack, a queue, a heap,
// a map and a set, a 2-D table, a linked list, a binary search tree, a BFS
// over a graph, recursion, text) written in C++, C, Python, Java and
// JavaScript (tests/fixtures/dryrun-structures). Each is traced exactly as
// the site traces it (src/dryrun → the judge's own runner) and turned into
// frames by the client; the test checks the structure appears, the program
// still prints the right answer, and every step shows something on the
// stage (the variables are drawn there, so no step is ever empty).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { dryRun } = require('../src/dryrun');
const judge = require('../src/judge');

const FIX = path.join(__dirname, 'fixtures', 'dryrun-structures');
const DIR = path.join(__dirname, '..', 'client', 'src', 'components', 'solve', 'dryrun');
let replay, toFrames, setLanguage, traceFrames;
test.before(async () => {
  ({ replay, setLanguage } = await import(path.join(DIR, 'replay.ts')));
  ({ toFrames } = await import(path.join(DIR, 'toFrames.ts')));
  ({ traceFrames } = await import(path.join(__dirname, '..', 'client', 'src', 'motion', 'adapt', 'trace.ts')));
});

const LANGS = { cpp: 'cpp', c: 'c', py: 'python', java: 'java', js: 'javascript' };

/** What each program must show, and what it prints. */
const EXPECT = {
  stack: { picture: (s) => s.kind === 'stack', out: /^9 2$/ },
  queue: { picture: (s) => s.kind === 'queue', out: /^4 2$/ },
  deque: { picture: (s) => s.kind === 'queue', out: /^2$/ },
  pq: { picture: (s) => s.kind === 'tree' && /heap/.test(s.label ?? ''), out: /^(9|1)$/ },
  map: { picture: (s) => s.kind === 'map', also: (s) => s.kind === 'array' && /set/.test(s.label ?? ''), out: /^3 3$/ },
  obj: { picture: (s) => s.kind === 'map', out: /^3$/ },
  grid: { picture: (s) => s.kind === 'grid', out: /^10$/ },
  list: { picture: (s) => s.kind === 'list', out: /^3$/ },
  tree: { picture: (s) => s.kind === 'tree' && s.id !== 'recursion' && s.binary !== false, out: /^3$/ },
  graph: { picture: (s) => s.kind === 'graph', also: (s) => s.kind === 'queue' || s.kind === 'array', out: /^2$/ },
  rec: { picture: (s) => s.kind === 'tree' && s.id === 'recursion', out: /^3$/ },
  str: { picture: (s) => s.kind === 'array' && /text/.test(s.label ?? ''), out: /^(1|True)$/ },
  pair: { picture: (s) => s.kind === 'grid' || s.kind === 'array', out: /^1$/ },
  // Harder structures students build themselves.
  trie: { picture: (s) => s.kind === 'tree' && /ends a word/.test(s.label ?? ''), out: /^2$/ },
  dsu: { picture: (s) => s.kind === 'tree' && /sets/.test(s.label ?? ''), out: /^0 3$/ },
  gridbfs: { picture: (s) => s.kind === 'grid' && /^g\b/.test(s.label ?? ''), also: (s) => s.kind === 'queue', out: /^(6|4)$/ },
  dijkstra: { picture: (s) => s.kind === 'graph', also: (s) => s.kind === 'tree' && /heap/.test(s.label ?? ''), out: /^4$/ },
  topo: { picture: (s) => s.kind === 'graph', also: (s) => s.kind === 'queue', out: /^\[0, 1, 2, 3\]$/ },
  stackclass: { picture: (s) => s.kind === 'stack', out: /^3$/ },
  dll: { picture: (s) => s.kind === 'list' && s.doubly, out: /^2$/ },
  nary: { picture: (s) => s.kind === 'tree' && s.id !== 'recursion', out: /^5$/ },
  bsearch: { picture: (s) => s.kind === 'array' && s.pointers && 'mid' in s.pointers, out: /^3$/ },
  window: { picture: (s) => s.kind === 'array', out: /^9$/ },
  dp1: { picture: (s) => s.kind === 'array' && /^dp/.test(s.label ?? s.id.split(':').pop()), out: /^8$/ },
};

const cases = fs
  .readdirSync(FIX)
  .map((f) => ({ file: f, name: f.replace(/\.\w+$/, ''), ext: f.split('.').pop() }))
  .filter((c) => LANGS[c.ext] && EXPECT[c.name]);

test('the fixture set covers every structure in every language it is written for', () => {
  assert.ok(cases.length >= 55, `${cases.length} programs`);
  for (const lang of ['cpp', 'py', 'java', 'js'])
    for (const name of ['stack', 'queue', 'grid', 'list', 'tree', 'graph', 'rec'])
      assert.ok(cases.some((c) => c.ext === lang && c.name === name), `${name}.${lang} is missing`);
});

for (const c of cases) {
  test(`${c.name} (${LANGS[c.ext]}) is drawn as itself`, { timeout: 120000 }, async () => {
    const code = fs.readFileSync(path.join(FIX, c.file), 'utf8');
    const lang = LANGS[c.ext];
    const res = await dryRun(code, lang, '', judge.quickRun);
    assert.equal(res.ok, true, `${c.file}: ${res.error || res.stderr}`);
    assert.match(res.stdout.trim(), EXPECT[c.name].out, `${c.file} prints the right answer`);
    setLanguage(lang);
    const frames = toFrames(replay(res.events), code, res.stdout, lang);
    assert.ok(frames.length > 2, `${c.file}: steps`);
    const all = frames.flatMap((f) => f.structures);
    assert.ok(all.some(EXPECT[c.name].picture), `${c.file}: no ${c.name} picture (got ${[...new Set(all.map((s) => `${s.kind}:${s.label ?? s.id}`))].join(', ')})`);
    if (EXPECT[c.name].also) assert.ok(all.some(EXPECT[c.name].also), `${c.file}: its second structure is missing`);
    // After the first variable exists, no step has an empty stage.
    const first = frames.findIndex((f) => f.structures.some((s) => s.kind !== 'output' && s.kind !== 'calls'));
    for (const [i, f] of frames.entries()) {
      if (i < first || f.kind !== 'line') continue;
      const stage = f.structures.filter((s) => s.kind !== 'output' && s.kind !== 'calls' && (s.kind !== 'vars' || (s.onStage && Object.keys(s.vars).length)));
      assert.ok(stage.length, `${c.file}: step ${i + 1} (line ${f.line}) draws nothing`);
    }
    // And the library can draw every frame.
    const drawn = traceFrames(frames);
    assert.equal(drawn.length, frames.length);
  });
}
