'use strict';
// Operating Systems figures (docs/gate/os/LIVE.md): every figure is sound for everything it offers, stands
// inside its stage at every width, and moves without a jump from step to step.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'content/gate-notes/os/machines');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);
const files = () => fs.readdirSync(dir).map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]).filter(([, v]) => v.kind === 'system');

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
  const [{ systemProblems }, { withScenes }] = await Promise.all(['system/spec.ts', 'network/spec.ts'].map(load));
  const all = new Map(files());
  assert.ok(all.size);
  for (const [name, spec] of all) {
    assert.deepEqual(systemProblems(spec), [], name);
    assert.deepEqual(withScenes(spec, (n) => all.get(n)).problems, [], name);
  }
});

// The words of a failure are made only when one happens: these checks run for every shape in every frame.
const ok = (fine, say) => { if (!fine) assert.fail(say()); };

test('nothing leaves the stage, no two things share an id, and every move is smooth', async () => {
  const [C, S, V, P, L, B] = await Promise.all(['system/spec.ts', 'network/spec.ts', 'compiler/view.ts', 'network/picture.ts', 'network/panels/index.ts', 'network/between.ts'].map(load));
  for (const [name, spec] of files()) {
    if (!spec.view) continue;
    const view = S.viewIn(C.MODULES, spec.view), data = spec.data ?? {};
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
            // Only the empty rim of a circuit board (RIM, 0.6 of a 10 px unit) may be cut off at the sides.
            const side = it.id.endsWith('.bench') ? 6.1 : 3;
            ok(!b || (b.every(Number.isFinite) && b[0] >= -side && b[1] >= -3 && b[2] <= w * 1.09 + side && b[3] <= lay.h + 4), () => `${at(i)}: ${it.id} is off the stage: ${b}`);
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

test('what the places panel must not do is refused', async () => {
  const [S, P] = await Promise.all(['network/spec.ts', 'system/picture.ts', 'system/spec.ts'].map(load));
  const places = [{ id: 'q', name: 'Queue', slots: 2 }, { id: 'c', name: 'Processor', slots: 1, look: 'cpu' }];
  const said = (more) => { const s = P.system('x'); s.step('Title', 'Why.', [{ id: 'p', kind: 'places', places, wide: [['q', 'c']], narrow: [['q'], ['c']], jobs: [], ...more }]); return S.runProblems(s.done(), S.PHONE).join('\n'); };
  assert.equal(said({ jobs: [{ id: 'a', name: 'A', at: 'q', slot: 0, left: 2, total: 4 }] }), '');
  assert.match(said({ jobs: [{ id: 'a', name: 'A', at: 'z', slot: 0 }] }), /does not exist/);
  assert.match(said({ jobs: [{ id: 'a', name: 'A', at: 'c', slot: 1 }] }), /room for 1/);
  assert.match(said({ jobs: [{ id: 'a', name: 'A', at: 'q', slot: 0 }, { id: 'b', name: 'B', at: 'q', slot: 0 }] }), /one slot/);
  assert.match(said({ narrow: [['q']] }), /every place once/);
});

test('the numbers a lesson tells about a live figure are the numbers the figure shows', async () => {
  const [{ views }] = await Promise.all(['system/views/sched.ts'].map(load));
  const all = new Map(files());
  const lesson = (n) => fs.readdirSync(path.join(root, 'content/gate-notes/os/02-cpu-scheduling')).filter((f) => f.startsWith(n)).map((f) => fs.readFileSync(path.join(root, 'content/gate-notes/os/02-cpu-scheduling', f), 'utf8'))[0];
  const last = (name, input) => {
    const { view, data } = all.get(name);
    const v = views[view.split('/')[1]];
    const base = Object.fromEntries(v.controls(data).map((c) => [c.key, c.kind === 'lines' ? c.tries[0].lines.join('\n') : c.kind === 'choice' ? c.value ?? c.options[0][0] : c.kind === 'text' ? c.tries[0] : String(c.value)]));
    const program = data.programs?.find((p) => p.name === input.program);
    const s = v.make(data, { ...base, ...(program ? { jobs: program.lines.join('\n'), tasks: program.lines.join('\n') } : {}), ...input });
    return JSON.stringify(s);
  };
  for (const [n, name, input, shown, told] of [
    ['01', 'os-02-fcfs', { program: 'Long one first' }, 'Mean waiting time 10.5', 'mean waiting time is 10.5'],
    ['01', 'os-02-fcfs', { program: 'Long one last' }, 'Mean waiting time 2.75', 'falls to 2.75'],
    ['02', 'os-02-shortest', {}, 'Mean waiting time 3"', 'Mean waiting time: 3.'],
    ['02', 'os-02-shortest', { policy: 'sjf' }, 'Mean waiting time 4"', 'The mean rises to 4.'],
    ['02', 'os-02-guess', { bursts: '3 3 3 12 12 12 12', alpha: '0.2' }, 'Burst 7 takes 12; the next guess is 9.362', 'still only about 9.4'],
    ['02', 'os-02-guess', { bursts: '3 3 3 12 12 12 12', alpha: '0.9' }, 'Burst 4 takes 12; the next guess is 11.101', 'jumps to 11.1'],
    ['04', 'os-02-priority', {}, 'Mean waiting time 3.5', 'Mean waiting time: 3.5'],
    ['04', 'os-02-priority', { policy: 'prio' }, 'Mean waiting time 4.75', 'rises to 4.75'],
    ['04', 'os-02-aging', { every: '2' }, 'At 8, L runs at last', 'reaches 1 at time 8'],
    ['04', 'os-02-aging', { every: '4' }, 'At 16, L runs at last', 'but only at 16'],
    ['05', 'os-02-cores', {}, 'The last one ends at 11', 'the last one ends at 11'],
    ['05', 'os-02-cores', { order: 'lpt' }, 'The last one ends at 9', 'longest first it ends at 9'],
    ['05', 'os-02-cores', { program: 'Longest first is not best' }, 'The last one ends at 9', 'the given order ends at 9'],
    ['05', 'os-02-cores', { program: 'Longest first is not best', order: 'lpt' }, 'The last one ends at 11', 'longest first only at 11'],
    ['06', 'os-02-deadlines', {}, 'T2 misses its deadline at 7', 'T2 misses its deadline at 7'],
    ['06', 'os-02-deadlines', { policy: 'edf' }, 'Every deadline is met up to 35', 'every deadline is met up to 35'],
  ]) {
    const got = last(name, input);
    assert.ok(got.includes(shown), `${name} ${JSON.stringify(input)} does not show “${shown}”`);
    assert.ok(lesson(n).includes(told), `lesson ${n} does not say “${told}”`);
  }
});

test('threads: what the lessons tell is what the figures show, and a tap goes on from the picture on screen', async () => {
  const { views } = await load('system/views/sync.ts');
  const all = new Map(files());
  const folder = path.join(root, 'content/gate-notes/os/03-synchronisation');
  const lesson = (n) => fs.readFileSync(path.join(folder, fs.readdirSync(folder).find((f) => f.startsWith(n))), 'utf8');
  const make = (name, program, more = {}) => {
    const { view, data } = all.get(name);
    const p = data.programs.find((x) => x.name === program).lines.join('\n');
    return views[view.split('/')[1]].make(data, { program: p, arrows: p, order: '', ...more });
  };
  const rows = (run) => run.panels.at(-1).find((p) => p.kind === 'picks').rows.map((r) => `${r.name}: ${r.v}`);
  for (const [n, name, program, shown, told] of [
    ['01', 'os-03-race', 'Both add 1', 'x = 2: 2 of 20 orders', 'That is 2 of the 20 orders'],
    ['02', 'os-03-locks', 'Taking turns', 'Progress: broken', '**Taking turns** breaks progress'],
    ['02', 'os-03-locks', 'Flags only', 'Progress: broken', '**Flags only** breaks progress after four moves'],
    ['02', 'os-03-locks', 'Two lines swapped', 'Mutual exclusion: broken', 'Both get in after six moves'],
    ['02', 'os-03-locks', 'Test and set', 'Bounded waiting: broken', 'breaks only bounded waiting'],
    ['03', 'os-03-semaphores', 'B, then C, then A', 'prints BCA: 28 of 28 orders', 'All 28 orders print BCA'],
    ['03', 'os-03-semaphores', 'Opposite order', 'Stuck for ever: 4 of 18 orders', '4 of the 18 orders end in a deadlock'],
    ['04', 'os-03-buffer', 'Lock first, then wait', 'Nobody waits for ever: broken', 'The cook sleeps with the mutex in its hand'],
    ['04', 'os-03-buffer', 'No mutex', 'One hand at a time: broken', 'both have a hand on the shelf at once'],
    ['05', 'os-03-arrows', 'GATE 1993', 'Orders still possible: 19', '19 are left'],
    ['05', 'os-03-arrows', 'GATE 1993', 'Semaphores needed: 7', '7 arrows, 7 semaphores'],
    ['05', 'os-03-arrows', 'One arrow too many', 'Semaphores needed: 4', '4 semaphores are enough'],
  ]) {
    assert.ok(rows(make(name, program)).includes(shown), `${name}, ${program}: ${rows(make(name, program)).join(' | ')}`);
    assert.ok(lesson(n).includes(told), `lesson ${n} does not say “${told}”`);
  }
  assert.ok(rows(make('os-03-locks', 'Peterson')).every((r) => r.endsWith('holds')));
  assert.equal(make('os-03-locks', 'Flags only').frames.length, 5);
  assert.equal(make('os-03-locks', 'Two lines swapped').frames.length, 7);
  // The key under a thread: one move more, everything before it as it was.
  let run = make('os-03-race', 'Both add 1');
  let order = '';
  for (const i of [0, 1, 1, 0, 1, 0]) {
    const at = run.at ?? 0;
    order = run.panels[at].find((p) => p.kind === 'threads').cols[i].key.set.value;
    const next = make('os-03-race', 'Both add 1', { order });
    assert.equal(next.at, at + 1);
    assert.deepEqual(next.panels[at].find((p) => p.kind === 'shared'), run.panels[at].find((p) => p.kind === 'shared'));
    run = next;
  }
  assert.equal(run.frames.at(-1).note.title, 'A: x = R1');
  // An order made for one program means nothing in another.
  assert.equal(make('os-03-race', 'GATE 2015', { order }).at, undefined);
});

test('virtual memory: what the lessons tell is what the figures show, and the reader can play as well as OPT', async () => {
  const { views } = await load('system/views/memory.ts');
  const { firstInput } = await load('compiler/view.ts');
  const all = new Map(files());
  const folder = path.join(root, 'content/gate-notes/os/06-virtual-memory');
  const lesson = (n) => fs.readFileSync(path.join(folder, fs.readdirSync(folder).find((f) => f.startsWith(n))), 'utf8');
  const make = (name, input = {}) => {
    const { view, data } = all.get(`os-06-${name}`);
    const v = views[view.split('/')[1]];
    return v.make(data, { ...firstInput(v.controls(data)), ...input });
  };
  const strings = (name) => all.get(`os-06-${name}`).data.strings;
  for (const [n, name, input, shown, told] of [
    ['01', 'cost', { e: '3' }, '"81 times as long"', '81 times slower'],
    ['01', 'cost', { e: '5' }, '"1.8 times as long"', 'nearly twice as slow'],
    ['01', 'cost', { e: '6' }, '"1.08 times as long"', 'below 10 %'],
    ['01', 'cost', { e: '4', disk: 'ssd' }, '"1.1 times as long"', 'costs 10 %'],
    ['02', 'replace', {}, '9 page faults in 12 touches; the least possible is 7', 'FIFO makes 9 faults, LRU 10, and OPT 7'],
    ['02', 'replace', { rule: 'lru' }, '10 page faults in 12 touches', 'LRU 10'],
    ['02', 'replace', { refs: strings('replace')[2], rule: 'lru' }, '6 page faults', 'makes 6 faults, FIFO 8'],
    ['02', 'replace', { refs: strings('replace')[2] }, '8 page faults', 'makes 6 faults, FIFO 8'],
    ['02', 'clock', {}, '5 page faults', 'second chance makes 5 faults, FIFO 6'],
    ['02', 'clock', { rule: 'fifo' }, '6 page faults', 'second chance makes 5 faults, FIFO 6'],
    ['02', 'clock', { refs: strings('clock')[2] }, '9 page faults', 'gives 9 faults, exactly like FIFO'],
    ['02', 'frames', {}, '4 frames give 10 faults, 3 frames only 9', '9 faults against 10'],
    ['03', 'window', {}, '5 faults;', '5 faults, and the program needs between 1 and 4 frames'],
    ['03', 'window', { refs: strings('window')[1] }, '10 faults;', 'With Δ = 4 every touch is a fault'],
    ['03', 'window', { refs: strings('window')[1], d: '5' }, '"5 faults;', 'With Δ = 5 only the first five are'],
    ['03', 'crowd', {}, '57 % busy with 3 inside', 'busy 57 % of the time'],
    ['03', 'crowd', { n: '7' }, '10 % busy with 7 inside', 'falls to 10 %'],
    ['03', 'crowd', { n: '7', let: 'fit' }, 'busy with 6 inside', 'the seventh waits outside'],
    ['03', 'loops', {}, '36 faults, the other way 6', '36 faults, one for every number'],
    ['03', 'loops', { n: '6' }, '6 faults, the other way 6', 'now both walks cost 6'],
  ]) {
    assert.ok(JSON.stringify(make(name, input)).includes(shown), `${name} ${JSON.stringify(input)} does not show “${shown}”`);
    assert.ok(lesson(n).includes(told), `lesson ${n} does not say “${told}”`);
  }
  // Under LRU and OPT nothing is ever only in the smaller memory.
  for (const rule of ['lru', 'opt']) for (const refs of strings('frames')) assert.ok(!JSON.stringify(make('frames', { rule, refs }).panels.map((s) => s.find((p) => p.id === 'two'))).includes('"bad"'));
  // The game: always send away the page that is needed last, and it goes on from the choice that was made.
  const refs = strings('replace')[0].split(' ');
  let run = make('replace', { rule: 'mine' });
  for (let k = 0; k < 12; k++) {
    const mem = run.panels.at(-1).find((p) => p.kind === 'frames');
    if (!mem.frames[0].tap) break;
    const now = run.frames.length - 1;
    const later = mem.frames.map((_, f) => { const page = mem.pages.find((p) => p.at === f).name; const j = refs.findIndex((r, i) => i > now && r === page); return j < 0 ? 99 : j; });
    run = make('replace', { rule: mem.frames[later.indexOf(Math.max(...later))].tap.set.value });
    assert.equal(run.at, now);
  }
  assert.ok(JSON.stringify(run).includes('7 page faults in 12 touches, and fewer is not possible'));
  // A tap on a page is the next touch, and the figure goes on with it.
  const first = make('fault');
  const tap = first.panels.at(-1).find((p) => p.id === 'table').rows[0].cells[5].tap;
  const next = make('fault', { go: tap.set.value });
  assert.match(next.frames[next.at].note.title, /reads page 5: a page fault/);
  const fork = make('fork', { go: 'c1' });
  assert.match(fork.frames[fork.at].note.title, /copied/);
  assert.match(make('fork', { go: 'c1p1' }).frames.at(-1).note.title, /nobody shares it any more/);
});

test('memory management: what the lessons tell is what the figures show, and the reader can place the programs', async () => {
  const { views } = await load('system/views/address.ts');
  const { firstInput } = await load('compiler/view.ts');
  const all = new Map(files());
  const folder = path.join(root, 'content/gate-notes/os/05-memory-management');
  const lesson = (n) => fs.readFileSync(path.join(folder, fs.readdirSync(folder).find((f) => f.startsWith(n))), 'utf8');
  const make = (name, input = {}) => {
    const { view, data } = all.get(`os-05-${name}`);
    const v = views[view.split('/')[1]];
    return v.make(data, { ...firstInput(v.controls(data)), ...input });
  };
  const runs = (name) => all.get(`os-05-${name}`).data.runs;
  const [far, near] = ['0.8.16.24.32.40.48.56', '0.1.2.3.4.5.6.7'];
  for (const [n, name, input, shown, told] of [
    ['01', 'fit', { rule: 'best' }, '6 of 7 got in', 'best fit gets 6 of the 7 in, the other rules all 7'],
    ['01', 'fit', {}, '7 of 7 got in', 'the other rules all 7'],
    ['01', 'fit', { rule: 'worst' }, '7 of 7 got in', 'the other rules all 7'],
    ['01', 'fit', { rule: 'next' }, '7 of 7 got in', 'the other rules all 7'],
    ['01', 'fit', { run: runs('fit')[1] }, '6 of 7 got in', 'now first fit fails and best fit wins'],
    ['01', 'fit', { run: runs('fit')[1], rule: 'best' }, '7 of 7 got in', 'now first fit fails and best fit wins'],
    ...['first', 'best', 'worst', 'next'].map((rule) => ['01', 'fit', { run: runs('fit')[2], rule }, 'E needs 340 KB: no hole is large enough', 'every rule fails at E']),
    ['01', 'fit', { run: runs('fit')[2], pack: 'yes' }, '5 of 5 got in', 'and E gets in'],
    ['02', 'segments', {}, '⟨1, 100⟩ lies at 8292', 'the byte lies at 8292'],
    ['02', 'segments', { d: '300' }, 'A trap: outside the segment', 'stops at the first check'],
    ['02', 'segments', { s: '0', how: 'w' }, 'A trap: not allowed', 'stops at the second check'],
    ['03', 'pages', {}, '5900 lies at 1804', 'the byte is at 1804'],
    ['03', 'pages', { p: '12' }, '5900 lies at 9996', 'it lies at 9996'],
    ...[15, 14, 13].map((b) => ['03', 'pages', { va: String(5900 ^ (1 << b)) }, 'A trap: no such page', 'With the first three bits you leave the table']),
    ['04', 'tlb', {}, '4 hits in 12 touches; with names on the lines: 6', '4 of 12 touches are hits'],
    ['04', 'tlb', { run: runs('tlb')[1] }, '4 hits in 8 touches', 'With 4 lines half of the touches hit'],
    ['04', 'tlb', { run: runs('tlb')[1], n: '3' }, '0 hits in 8 touches', 'With 3 lines not one does'],
    ['04', 'tlb', { run: runs('tlb')[2] }, '2 hits in 8 touches; with names on the lines: 5', '2 hits against 5'],
    ['04', 'average', {}, '"130 ns"', '130 ns on average'],
    ['04', 'average', { k: '4' }, '"190 ns"', 'With four levels it is 190 ns'],
    ['04', 'average', { h: '98' }, '"112 ns"', '112 ns with one level'],
    ['04', 'average', { h: '98', k: '4' }, '"118 ns"', '118 ns with four'],
    ['04', 'average', { h: '9' }, 'makes everything slower', '**Below 10 % hits**'],
    ['05', 'levels', {}, '24 lines instead of 64', 'Two levels need 24 lines'],
    ['05', 'levels', { k: '3' }, '20 lines instead of 64', 'three levels 20'],
    ['05', 'levels', { used: near }, '16 lines instead of 64', '16 lines in all'],
    ['05', 'levels', { used: far }, '72 lines instead of 64', 'That makes 72 lines'],
    ['05', 'reverse', {}, 'Found after 5 reads', '5 reads. A5 has the same page number'],
    ['05', 'reverse', { ask: 'B8' }, 'Found after 8 reads', '8 reads, the whole table'],
    ['05', 'reverse', { ask: 'B8', how: 'hash' }, 'Found after 1 read', 'With the hash it is 1'],
    ['05', 'reverse', { how: 'hash' }, 'Found after 4 reads', 'still 4 reads'],
  ]) {
    assert.ok(JSON.stringify(make(name, input)).includes(shown), `${name} ${JSON.stringify(input)} does not show “${shown}”`);
    assert.ok(lesson(n).includes(told), `lesson ${n} does not say “${told}”`);
  }
  assert.ok(!JSON.stringify(make('average', { h: '10' })).includes('makes everything slower'));
  // The game: the hole that is chosen is taken, and the figure shows it there next.
  let run = make('fit', { rule: 'mine' });
  let asked = 0;
  for (;;) {
    const holes = run.panels.at(-1).find((p) => p.id === 'mem').cols[0].holes ?? [];
    const open = holes.filter((h) => h.tap);
    if (!open.length) break;
    asked += 1;
    const now = run.frames.length - 1;
    run = make('fit', { rule: open[0].tap.set.value });
    assert.equal(run.at, now + 1);
  }
  assert.ok(asked > 0);
  assert.ok(JSON.stringify(run).includes('7 of 7 got in'));
  // Every bit is a switch, and flipping it twice leads back.
  const bits = make('pages').panels.at(-1).find((p) => p.id === 'addr').rows[0].cells;
  assert.equal(bits.length, 16);
  for (const [i, b] of bits.entries()) assert.equal(Number(b.tap.set.value) ^ 5900, 1 << (15 - i));
});

test('deadlock: what the lessons tell is what the figures show, and the reader can be the banker', async () => {
  const views = { deadlock: (await load('system/views/deadlock.ts')).views, sync: (await load('system/views/sync.ts')).views };
  const { firstInput } = await load('compiler/view.ts');
  const all = new Map(files());
  const folder = path.join(root, 'content/gate-notes/os/04-deadlock');
  const lesson = (n) => fs.readFileSync(path.join(folder, fs.readdirSync(folder).find((f) => f.startsWith(n))), 'utf8');
  const make = (name, input = {}) => {
    const { view, data } = all.get(`os-04-${name}`);
    const [m, v] = view.split('/');
    return views[m][v].make(data, { ...firstInput(views[m][v].controls(data)), ...input });
  };
  const banks = all.get('os-04-bank').data.banks.map((b) => b.lines.join('\n'));
  const programs = all.get('os-04-order').data.programs.map((p) => p.lines.join('\n'));
  for (const [n, name, input, shown, told] of [
    ['01', 'ask', {}, 'This is a deadlock of P1, P2 and P3', 'three requests in a ring, and nobody can move'],
    ['01', 'ask', { way: 'two' }, 'a circle, but no deadlock', 'P1 and P2 form a circle, but P3 waits for nothing'],
    ['01', 'ask', { way: 'two' }, 'P1 gets R2 now', 'P1 gets its piece and the circle is open'],
    ['01', 'enough', {}, '3 can fail; 4 are always enough', 'With 4 pieces one is left over'],
    ['01', 'enough', { n: '2', k: '3', m: '5' }, '5 are always enough, and 4 would not be', '5 pieces are always enough, and 4 would not be'],
    ['01', 'enough', { k: '1', m: '1' }, 'One is always enough', 'a single piece is enough'],
    ['02', 'bank', {}, 'P3 can end: 3\u00a01\u00a02 fits into 4\u00a01\u00a03","text":"Nobody else fits', 'at first only P3 fits'],
    ['02', 'bank', { bank: banks[1] }, 'Safe, so P1 gets it', 'so P1 gets it'],
    ['02', 'bank', { bank: banks[2] }, 'Free are 3\u00a01\u00a01, and nobody fits', 'nobody fits into (3, 1, 1)'],
    ['02', 'bank', { bank: banks[3] }, 'Free are 3\u00a03, and nobody fits', 'need 4 of the first kind and only 3 are free'],
    ['03', 'ages', {}, 'T3 gives everything back and keeps its age. T2 gets R3 now', 'gives back R3, which T2 was waiting for'],
    ['03', 'ages', { way: 'wound' }, 'T1 takes R2 away from T2', 'It takes R2 away from T2'],
    ['03', 'ages', { way: 'none' }, '"Deadlock"', 'end in a deadlock'],
    ['03', 'order', {}, 'progress is broken', '"Progress" is broken'],
    ['03', 'claims', {}, 'P2 asks for R2: free, but not yet', 'It is free, but P2 has to wait'],
    ['03', 'claims', {}, 'P2 gets R2 now', 'When P1 has ended, P2 gets it'],
    ['03', 'claims', { way: 'give' }, 'This is a deadlock of P1 and P2', 'P1 and P2 are stuck'],
  ]) {
    assert.ok(JSON.stringify(make(name, input)).includes(shown), `${name} ${JSON.stringify(input)} does not show “${shown}”`);
    assert.ok(lesson(n).includes(told), `lesson ${n} does not say “${told}”`);
  }
  for (const program of programs.slice(1)) assert.ok(!JSON.stringify(make('order', { program })).includes('"broken"'), program);
  // The banker: whichever row that fits is tapped, everybody ends, and the figure goes on with it.
  for (const last of [false, true]) {
    let run = make('bank');
    let at = 0;
    let order = '';
    for (;;) {
      const rows = run.panels[at].find((p) => p.id === 'table').rows.filter((r) => r.tap);
      const go = at ? rows.at(last ? -1 : 0)?.tap.set.value : `${make('bank').panels[1].find((p) => p.id === 'table').rows.find((r) => r.tap).tap.set.value.split(':')[0]}:3`;
      if (!go) break;
      order = go;
      run = make('bank', { order });
      at = run.at;
      assert.equal(at, order.split(':')[1].length);
    }
    assert.match(order, /:3\d{4}$/);
    assert.match(run.frames[at].note.result, /^Safe/);
  }
  // Tapping a process, then a box, adds one move.
  const who = make('ask').panels[0].find((p) => p.id === 'who').processes[1].tap.set.value;
  const picked = make('ask', { go: who });
  assert.match(picked.frames[picked.at].note.title, /^P2: what does it want/);
  const box = picked.panels[picked.at].find((p) => p.id === 'who').kinds[2].tap.set.value;
  const done = make('ask', { go: box });
  assert.equal(done.frames[done.at].note.title, 'P2 asks for R3 and gets it');
});

test('processes and threads: what the lessons tell is what the figures show, and a tap goes on from there', async () => {
  const { views } = await load('system/views/process.ts');
  const { firstInput } = await load('compiler/view.ts');
  const all = new Map(files());
  const folder = path.join(root, 'content/gate-notes/os/01-processes');
  const lesson = (n) => fs.readFileSync(path.join(folder, fs.readdirSync(folder).find((f) => f.startsWith(n))), 'utf8');
  const data = (name) => all.get(`os-01-${name}`).data;
  const make = (name, input = {}) => views[name].make(data(name), { ...firstInput(views[name].controls(data(name))), ...input });
  const lines = (name, i) => data(name).programs[i].lines.join('\n');
  const event = (...ids) => ids.map((id) => ['add', 'print', 'getpid', 'read', 'page', 'halt', 'timer', 'disk'].indexOf(id)).join('');
  for (const [n, name, input, shown, told] of [
    ['01', 'jobs', {}, 'Ends at 250, the processor was busy 160 of it: 64 %', 'at 250, and the processor is busy 64 %'],
    ['01', 'jobs', { n: '2' }, 'Ends at 160, the processor was busy 160 of it: 100 %', 'they end at 160'],
    ...[['1', '33.3 % with one'], ['2', '57.1 % with two'], ['3', '61.5 % with three'], ['4', '88.9 % with four']].map(([k, t]) => ['01', 'jobs', { jobs: lines('jobs', 2), n: k }, `it: ${t.split(' ')[0]} %`, t]),
    ['02', 'call', {}, '4 mode changes, 1 process switch', 'four mode changes and one process switch'],
    ['02', 'call', { go: event('print', 'add') }, '0 mode changes, 0 process switches', 'no mode change at all'],
    ['02', 'call', { go: event('halt') }, 'does not carry it out', 'the hardware does not carry it out'],
    ['03', 'image', {}, '1 frame, 1 block on the heap', 'their frames are gone'],
    ['03', 'image', { run: 'b' }, 'the place that was given back before', 'gets the same place'],
    ['03', 'image', { run: 'c' }, 'Stack overflow', 'stack overflow'],
    ['03', 'image', { run: 'd' }, '1 frame, 6 blocks on the heap', 'a memory leak'],
    ['04', 'states', { go: 'five:1323' }, 'there is no such arrow', 'Try ready → waiting'],
    ['04', 'states', { go: 'five:1232' }, 'it stands in the ready queue first', 'P stands in the ready queue first'],
    ['04', 'states', { model: 'seven' }, 'Seven states, and 11 arrows', 'two more states and five more arrows'],
    ['05', 'fork', {}, '4 processes, 3 of them new; “hello” 4 times', '4 processes, and `hello` stands on the screen 4 times'],
    ['05', 'fork', { program: lines('fork', 2) }, '8 processes, 7 of them new', 'only 3 of them fork: 8 processes'],
    ['05', 'fork', { program: lines('fork', 4) }, '“hello” 14 times', '`hello` 14 times'],
    ['05', 'fork', { program: lines('fork', 5) }, '2 processes, 1 of them new; “done” once', '`never` is never printed'],
    ['06', 'threads', {}, 'Nobody runs from 2 to 8', 'T1 sleeps from 2 to 8'],
    ['06', 'threads', {}, '2 cores: all ended at 16', 'All have ended at 16'],
    ['06', 'threads', { k: '2' }, 'all ended at 9', 'All have ended at 9'],
    ['06', 'threads', { c: '4' }, 'all ended at 16', 'It stays at 16'],
    ...['1', '2', '4'].map((k) => ['06', 'threads', { threads: lines('threads', 2), k, c: '1' }, 'all ended at 16', 'always 16']),
    ['07', 'pipe', {}, 'The pipe is full: the writer sleeps', 'the writer sleeps in `write()`'],
    ['07', 'pipe', { room: '1' }, 'Over at 19', 'the end comes at 19 both times'],
    ['07', 'pipe', { room: '5' }, 'Over at 19', 'the end comes at 19 both times'],
    ['07', 'pipe', { end: 'forget' }, 'The reader sleeps for ever', 'the reader sleeps for ever'],
    ['07', 'pipe', { end: 'leave' }, 'SIGPIPE', 'brings SIGPIPE'],
  ]) {
    assert.ok(JSON.stringify(make(name, input)).includes(shown), `${name} ${JSON.stringify(input)} does not show “${shown}”`);
    assert.ok(lesson(n).includes(told), `lesson ${n} does not say “${told}”`);
  }
  // One process alone, twice: the figure stands where the last tap has led, and can be played to the end.
  const tap = (run, name) => run.panels[run.at ?? 0].find((p) => p.id === 'kin').members.find((m) => m.id === name).tap.set.value;
  const one = make('fork', { order: tap(make('fork'), 'P1') });
  const two = make('fork', { order: tap(one, 'P2') });
  assert.equal(two.at, 2);
  assert.match(two.frames[2].note.title, /^P2 calls fork\(\): P3 is born/);
  assert.match(two.frames.at(-1).note.result, /^4 processes/);
  // Too big for the picture, but the answer is given.
  assert.throws(() => make('fork', { program: 'int i;\nfor (i = 0; i < 10; i++)\n  if (i % 2 == 0) fork();' }), /makes 32 processes, so 31 new ones/);
  // A refused move is counted as a try, not as a change.
  assert.match(make('states', { go: 'five:4124' }).frames.at(-1).note.result, /^3 changes/);
});

test('files, disks and devices: what the lessons tell is what the figures show', async () => {
  const { views } = await load('system/views/files.ts');
  const { firstInput } = await load('compiler/view.ts');
  const all = new Map(files());
  const folder = path.join(root, 'content/gate-notes/os/07-files-disks-io');
  const lesson = (n) => fs.readFileSync(path.join(folder, fs.readdirSync(folder).find((f) => f.startsWith(n))), 'utf8');
  const data = (name) => all.get(`os-07-${name}`).data;
  const make = (name, input = {}) => views[name].make(data(name), { ...firstInput(views[name].controls(data(name))), ...input });
  const ask = data('arm').tries[1];
  for (const [n, name, input, shown, told] of [
    ['01', 'open', { go: 'of3' }, 'It moves for everybody who shares this entry', 'the place moves for P as well'],
    ['01', 'open', { go: 'o0o' }, 'its own place in the file: 0', 'the new entry begins at 0'],
    ['01', 'open', { go: 'ou0' }, 'P reads 10 bytes through 3', 'the file can still be read'],
    ['01', 'open', { go: 'ouc' }, 'The file is gone', 'freed with the last close'],
    ...[['row', 1, 7], ['linked', 4, 5], ['fat', 1, 2], ['index', 2, 3]].flatMap(([way, read, add]) => [['02', 'alloc', { way }, `${read} trip${read > 1 ? 's' : ''} to the disk`, '1 trip in a row, 4 trips when linked, 1 with a FAT in memory, 2 with an index block'], ['02', 'alloc', { way, does: 'add' }, `${add} trips to the disk`, '7 trips in a row, 5 when linked, 2 with a FAT, 3 with an index block']]),
    ...[['5', '1 trip;', '**Block 5:** a direct pointer, 1 trip'], ['100', '2 trips;', '**Block 100:** 2 trips'], ['2000', '3 trips;', '**Block 2000:** 3 trips'], ['1000000', '4 trips;', '**Block 1,000,000:** 4 trips']].map(([k, x, t]) => ['02', 'inode', { k }, x, t]),
    ['02', 'inode', {}, '16.06 GB', 'has 16.06 GB'],
    ['02', 'inode', { address: '8' }, '2.02 GB', 'shrinks to 2.02 GB'],
    ...[['fcfs', 640], ['sstf', 236], ['scan', 331], ['cscan', 382], ['look', 299], ['clook', 322]].map(([rule, t]) => ['03', 'arm', { rule }, `: ${t} tracks`, `${{ fcfs: 'FCFS', sstf: 'SSTF', scan: 'SCAN', cscan: 'C-SCAN', look: 'LOOK', clook: 'C-LOOK' }[rule]} ${t}`]),
    ['03', 'arm', { rule: 'sstf', ask }, 'SSTF: 85 tracks', 'equal with 85'],
    ['03', 'arm', { rule: 'look', ask }, 'LOOK: 85 tracks', 'equal with 85'],
    ['03', 'arm', { ask }, 'FCFS: 204 tracks', 'FCFS needs 204'],
    ['04', 'device', {}, '36 of 36: 100 %', 'polling takes the CPU 100 %'],
    ['04', 'device', {}, '16 of 48: 33.3 %', 'interrupts 33.3 %'],
    ['04', 'device', {}, '9 of 38: 23.7 %', 'DMA 23.7 %'],
    ['04', 'device', { d: '2', h: '6' }, '28 of 36', '28 units of CPU time'],
    ['04', 'device', { d: '2', h: '6' }, '12 of 12', 'polling only 12'],
    ['05', 'raid', { go: '1' }, 'Drive 2 dead, and nothing is lost', 'RAID 5, one drive:** nothing is lost'],
    ['05', 'raid', { go: '01' }, '6 of 12 bytes are lost', '6 of the 12 bytes are lost'],
    ['05', 'raid', { go: '03', level: '6' }, 'dead, and nothing is lost', 'any two drives:** nothing is lost'],
    ['05', 'raid', { go: '02', level: '10' }, 'dead, and nothing is lost', 'drives 1 and 3 may die together'],
    ['05', 'raid', { go: '01', level: '10' }, 'bytes are lost', 'drives 1 and 2 may not'],
    ...[['5', 4], ['6', 6], ['10', 2]].map(([level, t]) => ['05', 'raid', { go: 'a', level }, `${t} trips for one small write`, `${t} ${level === '5' ? 'trips ' : ''}with RAID ${level}`]),
    ['05', 'crash', {}, 'The lists agree, but the file holds old bytes', 'fsck repairs the bitmap, but the file holds old bytes'],
    ['05', 'crash', { at: 'none:2' }, 'fsck cannot see', 'fsck finds nothing wrong'],
    ...[2, 3, 4].map((k) => ['05', 'crash', { mode: 'ordered', at: `ordered:${k}` }, 'As if the change had never begun', 'as if the change had never begun']),
    ...[5, 6].map((k) => ['05', 'crash', { mode: 'ordered', at: `ordered:${k}` }, 'The change is there, whole', 'the change is there, whole']),
    ['06', 'rights', { kept: 'lists' }, 'Allowed after 3 looks', 'three entries of the report'],
    ['06', 'rights', { kept: 'tickets' }, 'Allowed after 1 look', 'With tickets only one'],
  ]) {
    assert.ok(JSON.stringify(make(name, input)).includes(shown), `${name} ${JSON.stringify(input)} does not show “${shown}”`);
    assert.ok(lesson(n).includes(told), `lesson ${n} does not say “${told}”`);
  }
  // Whatever the reader taps leads on: there is always a next move.
  let go = '';
  for (let i = 0; i < 12; i++) {
    const run = make('open', { go });
    const keys = run.panels.at(-1).flatMap((p) => [...(p.rows ?? []).map((r) => r.set), ...(p.cols ?? []).flatMap((c) => c.cards.map((k) => k.tap?.set))]).filter(Boolean);
    assert.ok(keys.length, `nothing to tap after ${go}`);
    go = keys[(i * 5) % keys.length].value;
  }
  assert.throws(() => make('arm', { ask: '53, 98' }), /a colon/);
  assert.throws(() => make('inode', { k: '99999999' }), /cannot have a block/);
});

test('the whole system: what the lessons tell is what the figures show', async () => {
  const { views } = await load('system/views/whole.ts');
  const { firstInput } = await load('compiler/view.ts');
  const all = new Map(files());
  const folder = path.join(root, 'content/gate-notes/os/08-whole-system');
  const lesson = fs.readFileSync(path.join(folder, '01-whole-system.md'), 'utf8');
  const data = (name) => all.get(`os-08-${name === 'run' ? 'whole' : name}`).data;
  const make = (name, input = {}) => views[name].make(data(name), { ...firstInput(views[name].controls(data(name))), ...input });
  const app = (name) => data('run').apps.find((a) => a.name === name).lines.join('\n');
  const end = (ms) => new RegExp(`ended ${ms} ms after the tap`);
  for (const [name, input, shown, told] of [
    ['run', {}, /ended 53 ms after the tap: Home needed 2, App ran 11,/, 'it ends 53 ms after the tap, and runs for only 11 of them'],
    ['run', { app: app('Same file twice') }, end(29), '**Same file twice:** 29 ms'],
    ['run', { app: app('Big app') }, end(66), '66 ms with 4 frames'],
    ['run', { app: app('Big app'), frames: '3' }, end(78), '78 ms with 3'],
    ['run', { app: app('Big app'), frames: '6' }, end(57), '57 ms with 6'],
    ['run', { music: 'never' }, /never comes to its end/, 'the app never comes to its end'],
    ['time', { try: 'ssd' }, /^SSD: 30 ms, 23 ms less/, '**SSD:** 30 ms instead of 53'],
    ['time', { try: 'frames' }, /^More memory: still 53 ms/, '**More memory:** still 53 ms'],
    ['time', { try: 'short' }, /^Short lock: 50 ms, 3 ms less/, '**Short lock:** 50 ms'],
    ['time', { try: 'turn' }, /^Longer turns: 65 ms, 12 ms more/, '**Longer turns:** 65 ms'],
  ]) {
    const last = (name === 'run' ? make('run', input) : views.time.make(data('time'), input)).frames.at(-1).note;
    assert.match(name === 'run' ? last.result : last.title, shown);
    assert.ok(lesson.includes(told), `the lesson does not say “${told}”`);
  }
  // What the changes say of themselves: the pieces of the time of App, before and after.
  const { parse, run } = await load('system/rules/whole.ts');
  const d = data('time');
  const spent = (c = {}) => run({ app: parse(d.app.join('\n')), music: parse((c.music ?? d.music).join('\n')), frames: c.frames ?? d.frames, turn: c.turn ?? d.turn, disk: c.disk ?? d.disk }).spent;
  const by = Object.fromEntries(d.changes.map((c) => [c.id, spent(c)]));
  const was = spent();
  assert.deepEqual([was.disk, was.lock, was.ready, by.ssd.disk, by.ssd.lock, by.ssd.ready], [24, 6, 10, 3, 0, 14]);
  assert.deepEqual([by.short.lock, by.short.ready, by.turn.ready, by.turn.born - was.born, by.frames.disk], [0, 13, 21, 3, 24]);
  // A wrong chapter is crossed out, a right one leads on, and the end counts the first taps.
  const asks = data('signs').asks;
  const all6 = asks.map((a) => a.chapter).join('');
  const signs = (go) => views.signs.make(data('signs'), { go });
  assert.match(signs(all6).frames.at(-1).note.result, /^All 6 named, 6 at the first tap/);
  assert.match(signs(`1${all6}`).frames.at(-1).note.result, /^All 6 named, 5 at the first tap/);
  assert.equal(signs('1').panels.at(-1)[0].rows[1].set, undefined);
  assert.equal(signs('1').at, 1);
});

test('the open computer keeps its lists clear of the disk on the smallest phone', async () => {
  const [{ views }, { firstInput }, L] = await Promise.all(['system/views/whole.ts', 'compiler/view.ts', 'network/panels/index.ts', 'system/spec.ts'].map(load));
  const d = files().find(([f]) => f === 'os-08-whole')[1].data;
  const run = views.run.make(d, firstInput(views.run.controls(d)));
  for (const w of [238, 250, 280, 328]) for (const items of L.layoutNet(run.panels, w).steps) {
    const by = (end) => items.find((x) => x.id.endsWith(end));
    const [screen, disk] = [by('.tr.screen'), items.filter((x) => x.k === 'tap' && x.label === 'Look into the disk').sort((a, b) => b.y - a.y)[0]];
    assert.ok(screen.y + screen.h <= disk.y, `${w} px: the last list ends at ${screen.y + screen.h}, the disk begins at ${disk.y}`);
  }
});
