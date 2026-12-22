'use strict';
// Nexora Motion pushdown: the stack machines, their pictures and every figure
// of chapter 7 say only true things, for every value a student can set.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const dir = path.join(__dirname, '..', 'client', 'src', 'motion', 'pushdown');
const load = (f) => import(pathToFileURL(path.join(dir, f)).href);

/** Every drawing of kind "pushdown" in the notes, by file name. */
const NOTES = path.join(__dirname, '..', 'content', 'gate-notes');
const figures = fs.readdirSync(NOTES).flatMap((s) => {
  const d = path.join(NOTES, s, 'machines');
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.json')).map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'))]) : [];
}).filter(([, s]) => s.kind === 'pushdown');

const split = (w, a, b) => { const m = new RegExp(`^(${a}*)(${b}*)$`).exec(w); return m && [m[1].length, m[2].length]; };

/** Every machine a figure can show. */
async function machines() {
  const { machineOfPick, filled } = await load('spec.ts');
  return figures.flatMap(([name, s]) => {
    if (s.show === 'machine') return s.picks.map((p) => [name, machineOfPick(p).machine]);
    if (s.show === 'signal') return [[name, s.left.machine], [name, s.right.machine]];
    if (s.show === 'bricks') return [[name, s.machine]];
    if (s.show === 'fill') return [[name, filled(s.machine, s.slots, s.slots.map((g) => g.right))]];
    return [];
  });
}
async function ranges() {
  const { makeRange, RANGE_MAX } = { ...(await load('families.ts')), ...(await load('spec.ts')) };
  const out = [];
  for (let most = 1; most <= RANGE_MAX; most++) for (let least = 0; least <= most; least++) out.push([{ kind: 'range', least, most }, makeRange({ kind: 'range', least, most })]);
  return out;
}

test('there are figures to check, and every one is valid', async () => {
  const { pushdownProblems } = await load('spec.ts');
  assert.ok(figures.length >= 24);
  for (const [name, s] of figures) assert.deepEqual(pushdownProblems(s), [], name);
});

test('a bad figure is refused with a reason', async () => {
  const { pushdownProblems } = await load('spec.ts');
  const good = figures.find(([, s]) => s.show === 'machine' && !s.picks[0].range)[1];
  const bad = structuredClone(good);
  bad.picks[0].machine.moves[0][3] = 'nowhere';
  assert.ok(pushdownProblems(bad).length > 0);
  assert.ok(pushdownProblems({ ...good, show: 'dance' }).length > 0);
});

test('a range machine accepts exactly least·n ≤ m ≤ most·n, for every value a student can set', async () => {
  const { accepts, words } = await load('pda.ts');
  for (const [f, { machine }] of await ranges()) {
    for (const w of words(machine.alphabet, 9)) {
      const c = split(w, '0', '1');
      assert.equal(accepts(machine, w), !!c && f.least * c[0] <= c[1] && c[1] <= f.most * c[0], `${JSON.stringify(f)} on ${w}`);
    }
  }
});

test('the counting machines and their totals are right for every rule and length', async () => {
  const { COUNT_RULES } = await load('families.ts');
  const { countFrames } = await load('frames.ts');
  const { COUNT_MAX } = await load('spec.ts');
  const ok = { fewer: (n, m) => m < n, 'at-most': (n, m) => m <= n, between: (n, m) => n <= m && m <= 2 * n };
  assert.deepEqual(Object.keys(ok).sort(), Object.keys(COUNT_RULES).sort());
  for (const rule of Object.keys(ok)) for (let len = 2; len <= COUNT_MAX; len++) {
    const last = countFrames(rule, len).at(-1);
    assert.deepEqual(last.rows.map((r) => r.ok), last.rows.map((r) => ok[rule](r.a, r.b)), `${rule} ${len}`);
    const total = last.rows.filter((r) => r.ok).length;
    assert.ok(last.result.includes(`${total} string`), last.result);
  }
});

test('the live branches agree with the search, on every short string', async () => {
  const { accepts, branches, words } = await load('pda.ts');
  const all = [...(await machines()), ...(await ranges()).map(([f, m]) => [JSON.stringify(f), m.machine])];
  for (const [name, m] of all) {
    if (m.moves.some(([, a, x, , y]) => !a && x && y.length > x.length)) continue; // a grammar machine can grow without reading
    for (const w of words(m.alphabet, m.alphabet.length > 2 ? 5 : 7)) {
      const end = branches(m, w).at(-1);
      assert.equal(end.some((l) => l.is === 'yes'), accepts(m, w), `${name} on ${w || 'ε'}`);
    }
  }
});

test('a run ends with the right verdict, and says why', async () => {
  const { accepts, words } = await load('pda.ts');
  const { runFrames } = await load('frames.ts');
  for (const [name, m] of await machines()) for (const w of words(m.alphabet, 5)) {
    const last = runFrames(m, w).at(-1);
    assert.equal(last.result, accepts(m, w) ? 'Accepted.' : 'Rejected.', `${name} on ${w || 'ε'}`);
  }
});

test('a build draws every state and every move once, and its last step is the whole machine', async () => {
  const { machineOfPick } = await load('spec.ts');
  const picks = figures.flatMap(([n, s]) => (s.show === 'machine' && s.tabs.includes('build') ? s.picks.map((p) => [n, p]) : []));
  const all = [...picks.map(([n, p]) => [n, machineOfPick(p)]), ...(await ranges()).map(([f, m]) => [JSON.stringify(f), m])];
  assert.ok(all.length > 5);
  for (const [name, { machine, steps }] of all) {
    assert.deepEqual(steps.flatMap((s) => s.states ?? []).sort(), machine.states.map((s) => s.id).sort(), name);
    assert.deepEqual(steps.flatMap((s) => s.moves ?? []).sort((a, b) => a - b), machine.moves.map((_, i) => i), name);
  }
});

test('no label touches another and nothing leaves the picture, on a phone and on a wide page', async () => {
  const { layoutPda, pdaLayoutProblems } = await load('layout.ts');
  const all = [...(await machines()), ...(await ranges()).map(([f, m]) => [JSON.stringify(f), m.machine])];
  for (const [name, m] of all) for (const width of [292, 640]) assert.deepEqual(pdaLayoutProblems(layoutPda(m, width), width), [], `${name} at ${width}`);
});

test('steps are short and complete', async () => {
  const F = await load('frames.ts');
  const { machineOfPick, PLACES } = await load('spec.ts');
  const { parseGrammar } = await load('pda.ts');
  const { COUNT_RULES } = await load('families.ts');
  const lists = [];
  for (const [name, s] of figures) {
    if (s.show === 'machine') for (const p of s.picks) {
      const { machine, steps } = machineOfPick(p);
      if (s.tabs.includes('build')) lists.push([name, F.buildFrames(steps)]);
      for (const w of p.tries) lists.push([name, s.view === 'branches' ? F.branchFrames(machine, w, s.guess) : F.runFrames(machine, w)]);
    }
    if (s.show === 'grammar') for (const p of s.picks) for (const w of p.tries) lists.push([name, F.grammarFrames(parseGrammar(p.rules), w)]);
    if (s.show === 'bricks') for (const w of s.tries) lists.push([name, F.brickStory(s.machine, w).frames]);
    if (s.show === 'rings') for (const p of [undefined, ...s.picks]) lists.push([name, F.ringFrames(s.rings, p)]);
    if (s.show === 'power') for (const r of s.rows) assert.ok(r.why.length <= 260, name);
  }
  for (const rule of Object.keys(COUNT_RULES)) lists.push([rule, F.countFrames(rule, 8)]);
  for (let p = PLACES[0]; p <= PLACES[1]; p++) lists.push([`limit ${p}`, F.limitFigure(p).frames]);
  assert.ok(lists.length > 30);
  for (const [name, frames] of lists) for (const f of frames) {
    assert.ok(f.title, `${name}: a step without a title`);
    assert.ok((f.text ?? '').length <= 260, `${name}: “${f.title}” is too long`);
    assert.ok(!/undefined|NaN|\b1 (letters|branches|strings|bricks)\b/.test(`${f.title} ${f.text ?? ''} ${f.result ?? ''}`), `${name}: ${f.title} ${f.text}`);
  }
});

test('a limited stack unfolds into one state for each content', async () => {
  const { limitFigure } = await load('frames.ts');
  const { PLACES } = await load('spec.ts');
  for (let p = PLACES[0]; p <= PLACES[1]; p++) assert.match(limitFigure(p).frames.at(-1).result, new RegExp(`^${2 * p - 1} states`));
});

test('the wall of bricks gives rules that generate the string', async () => {
  const { brickStory } = await load('frames.ts');
  const { machine } = figures.find(([, s]) => s.show === 'bricks')[1];
  for (let n = 1; n <= 4; n++) {
    const w = 'a'.repeat(n) + 'b'.repeat(n);
    const { list } = brickStory(machine, w);
    const read = (i) => list[i].read + list[i].kids.map(read).join('');
    assert.equal(read(0), w);
    for (const b of list) assert.equal(b.kids.map((k) => list[k].word).join(''), b.word.slice(b.read.length));
  }
});

test('a build-it-yourself machine: the answer passes, every other single choice is caught', async () => {
  const { filled } = await load('spec.ts');
  const { disagree, clash } = await load('pda.ts');
  const fills = figures.filter(([, s]) => s.show === 'fill');
  assert.equal(fills.length, 4);
  for (const [name, s] of fills) {
    const right = s.slots.map((g) => g.right);
    const target = filled(s.machine, s.slots, right);
    if (s.deterministic) assert.equal(clash(target), null, name);
    s.slots.forEach((g, i) => {
      for (const c of [...g.options.keys(), null]) {
        if (c === g.right) continue;
        const mine = filled(s.machine, s.slots, right.map((r, k) => (k === i ? c : r)));
        assert.ok(disagree(mine, target, s.upto) !== null || (s.deterministic && clash(mine)), `${name}: gap ${i + 1} with choice ${c} also passes`);
      }
    });
  }
});
