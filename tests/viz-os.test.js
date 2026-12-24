'use strict';
/*
  Viz engine: the timeline and machine elements used by Operating Systems
  (gantt, queue, stack, code, chart). Good scenes validate, bad ones are
  refused with a message naming the field, and the numeric keys tween.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'viz', rel)).href);

let S, F, T;
test.before(async () => {
  S = await load('schema.ts');
  F = await load('frames.ts');
  T = await load('tween.ts');
});

const scene = () => ({
  version: 1,
  title: 'Scheduler parts',
  width: 640,
  height: 420,
  intro: 'A Gantt chart, the ready queue, a stack, code and a chart.',
  elements: [
    {
      id: 'g', type: 'gantt', x: 20, y: 20, w: 600, h: 40, t0: 0, t1: 10, cursor: 0,
      bars: [{ from: 0, to: 4, label: 'P1' }, { from: 4, to: 7, label: 'P2', tone: 'info' }, { from: 7, to: 10, label: 'idle' }],
    },
    { id: 'q', type: 'queue', x: 20, y: 100, cell: 48, items: ['P2', 'P3'], cap: 5, label: 'ready queue' },
    { id: 's', type: 'stack', x: 400, y: 100, w: 90, cellH: 28, items: ['main', 'f'], cap: 4 },
    { id: 'c', type: 'code', x: 20, y: 180, w: 300, lineH: 22, lines: ['pid = fork();', 'if (pid == 0)', '  exec(...);'], current: 0, marks: [2] },
    { id: 'k', type: 'chart', x: 360, y: 240, w: 260, h: 160, bars: [{ label: 'FCFS', value: 9.5 }, { label: 'SJF', value: 6.25 }], unit: ' ms' },
  ],
  steps: [
    {
      caption: 'Time moves to 7; the code moves to line 3; P3 joins.',
      patches: [
        { id: 'g', set: { cursor: 7 } },
        { id: 'c', set: { current: 2 } },
        { id: 'q', set: { items: ['P3', 'P4'] } },
      ],
    },
  ],
});

test('all five new elements validate', () => {
  assert.deepEqual(S.validateVizSpec(scene()), []);
  for (const t of ['gantt', 'queue', 'stack', 'code', 'chart']) assert.ok(S.VIZ_ELEMENT_TYPES.includes(t), t);
});

test('bad gantt, queue, stack and code are refused', () => {
  const bad = (mutate) => {
    const s = scene();
    mutate(s);
    return S.validateVizSpec(s);
  };
  const some = (errs, word) => assert.ok(errs.some((e) => e.includes(word)), `${word}: ${JSON.stringify(errs)}`);
  some(bad((s) => { s.elements[0].t1 = 0 }), 't1');
  some(bad((s) => { s.elements[0].bars[2].to = 12 }), 'bars');
  some(bad((s) => { s.elements[1].items = ['P2', 'P2'] }), 'items');
  some(bad((s) => { s.elements[1].items = ['a', 'b', 'c', 'd', 'e', 'f'] }), 'cap');
  some(bad((s) => { s.elements[2].items = ['a', 'b', 'c', 'd', 'e'] }), 'cap');
  some(bad((s) => { s.elements[3].current = 9 }), 'current');
  some(bad((s) => { s.elements[3].marks = [7] }), 'marks');
  some(bad((s) => { s.elements[4].bars = 'x' }), 'bars');
  some(bad((s) => { s.elements[4].h = 60 }), '.h');
  some(bad((s) => { s.elements[4].max = 0 }), '.max');
});

test('the cursor and the code line tween; the queue takes the new items', () => {
  const frames = F.buildFrames(scene(), 'wide');
  assert.equal(frames.length, 2);
  const mid = T.interpolateFrames(frames[0], frames[1], 0.5);
  const g = mid.elements.find((e) => e.id === 'g');
  assert.ok(g.cursor > 0 && g.cursor < 7, `cursor glides (${g.cursor})`);
  const c = mid.elements.find((e) => e.id === 'c');
  assert.ok(c.current > 0 && c.current < 2, `highlight glides (${c.current})`);
  assert.deepEqual(frames[1].elements.find((e) => e.id === 'q').items, ['P3', 'P4']);
});

test('the icon element: every picture has a drawing and validates, an unknown one is refused', async () => {
  const icons = fs.readFileSync(path.join(ROOT, 'client', 'src', 'viz', 'icons.ts'), 'utf8');
  const withIcon = (icon) => {
    const s = scene();
    s.elements.push({ id: 'pic', type: 'icon', cx: 60, cy: 360, r: 24, icon, label: 'Printer' });
    return S.validateVizSpec(s);
  };
  assert.ok(S.VIZ_ICONS.length > 0);
  for (const name of S.VIZ_ICONS) {
    assert.deepEqual(withIcon(name), [], name);
    assert.match(icons, new RegExp(`(^|[\\s{,'"])${name}['"]?\\s*[:,]`, 'm'), `icons.ts has no drawing for "${name}"`);
  }
  assert.ok(withIcon('dinosaur').length > 0);
});
