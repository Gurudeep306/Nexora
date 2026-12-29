'use strict';
// No two texts of a Databases figure stand on each other, and none leaves the stage: every step, every
// setting of the controls, on a phone, a tablet and a computer.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const MOTION = path.join(__dirname, '..', 'client', 'src', 'motion');
const DIR = path.join(__dirname, '..', 'content', 'gate-notes', 'dbms', 'machines');
const load = (f) => import(pathToFileURL(path.join(MOTION, f)).href);

const MONO = /tick|nt-note|port-n|cell-v|field-v|point-t|ruler-(name|number|edge-name)|pointer-t|db-key-t|db-opn-t/;
const sizeOf = (cls) => {
  if (/title|lane-name/.test(cls)) return 13;
  if (/db-(table|er-name|place|tx|attr-t|key-t)|nt-td-t/.test(cls)) return 12.5;
  if (/tick|note|db-null|port-n|packet-t|seg-n|field-n/.test(cls)) return 11;
  return /label|brace-t|axis-t|curve-t|mark-t/.test(cls) ? 11.5 : 12;
};

test('the texts of every database figure keep clear of each other', async () => {
  const [{ viewOf }, { offered }, { layoutNet }, { textWidth }] = await Promise.all(
    ['database/spec.ts', 'compiler/view.ts', 'network/panels/index.ts', 'layout.ts'].map(load));
  const boxOf = (t) => {
    const w = textWidth(t.t, sizeOf(t.cls), MONO.test(t.cls), 500);
    const x0 = t.anchor === 'middle' ? t.x - w / 2 : t.anchor === 'end' ? t.x - w : t.x;
    return { t: t.t, x0, x1: x0 + w, y: t.y };
  };
  const found = [];
  let figures = 0;
  for (const file of fs.readdirSync(DIR)) {
    const spec = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'));
    const view = spec.kind === 'database' && spec.view ? viewOf(spec.view) : null;
    if (!view?.make) continue;
    figures += 1;
    for (const input of offered(view.controls?.(spec.data ?? {}) ?? [])) {
      let lesson;
      try { lesson = view.make(spec.data ?? {}, input); } catch { continue; } // a setting the view refuses with a message
      if (!lesson.panels) continue;
      for (const width of [spec.wide ? 328 : 238, 640, 860]) {
        const laid = layoutNet(lesson.panels, width);
        laid.steps.forEach((items, i) => {
          const where = `${file} at ${width}, step ${i + 1}, ${JSON.stringify(input)}`;
          const boxes = items.filter((x) => x.k === 'text' && !x.turn && !x.clip).map(boxOf);
          boxes.forEach((a, k) => {
            if (a.x0 < -3 || a.x1 > width * Math.max(1, laid.over) + 3) found.push(`${where}: "${a.t}" leaves the stage`);
            for (const b of boxes.slice(k + 1)) {
              if (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 2.5 && Math.abs(a.y - b.y) < 8) found.push(`${where}: "${a.t}" on "${b.t}"`);
            }
          });
        });
      }
    }
  }
  assert.ok(figures, 'no figure was found');
  assert.deepEqual(found.slice(0, 10), []);
});
