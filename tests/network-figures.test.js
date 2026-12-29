'use strict';
// Computer Networks figures (docs/ui/network-figures.md): every figure is sound for everything it offers, stands
// inside its stage at every width, and moves without a jump from step to step.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'content/gate-notes/cn/machines');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);
const files = () => fs.readdirSync(dir).map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]).filter(([, v]) => v.kind === 'network');

/** The box of an item, near enough for "is it on the stage"; null for what has no box of its own. */
const box = (it) => {
  if (['rect', 'tex', 'window'].includes(it.k)) return [it.x, it.y, it.x + it.w, it.y + it.h];
  if (it.k === 'part') return [it.x - 26, it.y - 20, it.x + 26, it.y + 20];
  if (it.k === 'point') return [it.x - 5, it.y - 5, it.x + 5, it.y + 5];
  if (it.k === 'path') {
    const n = it.d.match(/-?\d+(\.\d+)?/g).map(Number);
    const [x, y] = [n.filter((_, i) => i % 2 === 0), n.filter((_, i) => i % 2)];
    return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
  }
  return null;
};

test('every figure and every scene is sound for everything it offers', async () => {
  const { networkProblems, withScenes } = await load('network/spec.ts');
  const all = new Map(files());
  assert.ok(all.size);
  for (const [name, spec] of all) {
    assert.deepEqual(networkProblems(spec), [], name);
    assert.deepEqual(withScenes(spec, (n) => all.get(n)).problems, [], name);
  }
});

// The words of a failure are made only when one happens: these checks run for every shape in every frame.
const ok = (fine, say) => { if (!fine) assert.fail(say()); };

test('nothing leaves the stage, no two things share an id, and every move is smooth', async () => {
  const [S, V, P, L, B] = await Promise.all(['network/spec.ts', 'compiler/view.ts', 'network/picture.ts', 'network/panels/index.ts', 'network/between.ts'].map(load));
  for (const [name, spec] of files()) {
    if (!spec.view) continue;
    const view = S.viewOf(spec.view), data = spec.data ?? {};
    if (!view.make) continue;
    for (const input of V.offered(view.controls?.(data) ?? [])) {
      const run = view.make(data, input);
      if (!P.isNet(run)) continue;
      for (const w of [spec.wide ? S.PHONE_WIDE : S.PHONE, 640, 860]) {
        const lay = L.layoutNet(run.panels, w);
        const at = (i) => `${name} ${JSON.stringify(input)} at ${w} px, step ${i + 1}`;
        lay.steps.forEach((items, i) => {
          ok(new Set(items.map((x) => x.id)).size === items.length, () => `${at(i)}: an id is used twice: ${items.map((x) => x.id).find((x, k, a) => a.indexOf(x) !== k)}`);
          ok(items.length <= 320, () => `${at(i)}: ${items.length} shapes`);
          for (const it of items) {
            const b = box(it);
            ok(!b || (b.every(Number.isFinite) && b[0] >= -3 && b[1] >= -3 && b[2] <= w * 1.09 + 3 && b[3] <= lay.h + 4), () => `${at(i)}: ${it.id} is off the stage: ${b}`);
          }
          if (!i) return;
          const move = B.change(lay.steps[i - 1], items);
          ok(move.ms <= 2200, () => `${at(i)}: takes ${move.ms} ms`);
          // Starts at the old picture, ends at the new one.
          const [first, last] = [move.at(0), move.at(move.ms)];
          const [was, will] = [B.still(lay.steps[i - 1]), B.still(items)];
          for (const [id, p] of will) for (const k of ['x', 'y', 'w', 'h', 'o']) if (p[k] !== undefined) ok(Math.abs(last.get(id)[k] - p[k]) < 0.2, () => `${at(i)}: ${id} ends at the wrong ${k}`);
          for (const [id, p] of was) if (first.get(id)?.o === 1) ok(Math.hypot(first.get(id).x - p.x, first.get(id).y - p.y) < 0.2, () => `${at(i)}: ${id} jumps when the step begins`);
          // One frame of a 60 Hz screen never carries a visible thing further than this.
          let old = first;
          for (let ms = 16; ms <= move.ms; ms += 16) {
            const now = move.at(ms);
            for (const [id, p] of now) {
              const q = old.get(id);
              if (p.o > 0.3 && q.o > 0.3) ok(Math.hypot(p.x - q.x, p.y - q.y) < 40, () => `${at(i)}: ${id} jumps ${Math.round(Math.hypot(p.x - q.x, p.y - q.y))} px at ${ms} ms`);
            }
            old = now;
          }
        });
      }
    }
  }
});

test('what a figure must not do is refused', async () => {
  const [S, P, W] = await Promise.all(['network/spec.ts', 'network/picture.ts', 'network/world.ts'].map(load));
  const run = (panels, step = ['Title', 'Why.']) => { const n = P.net('x'); n.step(step[0], step[1], panels); return n.done(); };
  const said = (l) => S.runProblems(l, S.PHONE).join('\n');
  assert.equal(said(run([W.world({ only: ['laptop', 'switch'] })])), '');
  assert.match(said(run([W.world({ only: ['laptop', 'switch'], packets: [{ id: 'p', at: 'server' }] })])), /not on the map/);
  assert.match(said(run([W.world({ only: ['laptop', 'switch', 'home'], packets: [{ id: 'p', at: 'home', via: ['laptop'] }] })])), /no link/);
  assert.match(said(run([W.world({ only: ['laptop', 'switch'], tones: { laptop: 'now', switch: 'now' } })])), /two machines/);
  assert.match(said(run([{ id: 'b', kind: 'bits', rows: [{ id: 'r', cells: Array.from({ length: 40 }, () => ({ v: '1' })) }] }])), /px wide/);
  assert.match(said(run([W.world()], ['Title', ''])), /no reason/);
  assert.match(S.networkProblems({ kind: 'network', title: 'T', view: 'layers/none' }).join(), /does not exist/);
  assert.match(S.networkProblems({ kind: 'network', title: 'T', acts: ['a'] }).join(), /two different/);
  assert.match(S.withScenes({ kind: 'network', title: 'T', acts: ['a', 'b'] }, () => undefined).problems.join(), /not a network figure/);
});
