'use strict';
/*
  The Data view (lane A's ask 3, docs/engineering/HANDOFF.md §4;
  client/src/engineering/views/data/data.ts): what each of the server's
  stores holds after each step, from the Sandbox's db.* events. Its state
  step by step on the recorded pilot run and on runs that update, replace
  and remove rows: every store and column from the start, each row with what
  the step did to it (new, changed, removed), long values cut to one cell.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const src = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', rel)).href);
const run = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'engineering', 'events', `${name}.json`), 'utf8'));
const catalogs = {
  en: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/en.json'), 'utf8')),
  pseudo: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/pseudo.json'), 'utf8')),
};

async function load() {
  const [T, D] = await Promise.all([src('engineering/i18n/t.ts'), src('engineering/views/data/data.ts')]);
  return { t: (lang) => T.createT({ lang, catalogs }), D };
}

/** An address book run like lesson 02-03's (tests/fixtures/engineering/data/addresses.json). */
const addressRun = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'engineering', 'data', 'addresses.json'), 'utf8'));

test('what each store holds, step by step: inserts, an update, a replace, a delete', async () => {
  const { D } = await load();
  const r = addressRun();
  assert.deepEqual(D.dataShape(r.events).map((s) => [s.store, s.columns]), [
    ['addresses', ['id', 'name', 'line', 'city', 'pin', 'landmark']],
    ['sessions', ['id']],
  ]);
  const at = (k) => Object.fromEntries([...D.dataAt(r.events, r.steps, k)].map(([s, rows]) => [s, [...rows.values()]]));
  assert.equal(at(0).addresses[0].pin, '411001');
  assert.equal(at(1).addresses[0].pin, '411038', 'the PATCH changed the pin');
  assert.deepEqual(at(2).addresses[0], { id: '1', pin: '411038' }, 'the PUT replaced the whole address: the landmark is gone');
  assert.equal(at(3).addresses.length, 2);
  assert.equal(at(4).addresses.length, 1, 'the second address was removed');
  assert.deepEqual(at(4).sessions, []);
  // a value too long for a cell is cut, with an ellipsis; objects are compact JSON
  assert.equal(D.cellText('x'.repeat(50)).length, 40);
  assert.ok(D.cellText('x'.repeat(50)).endsWith('…'));
  assert.equal(D.cellText({ a: 1 }), '{"a":1}');
  assert.equal(D.cellText(undefined), '');
});

test('the tables of a step: every store and column from the start, each row with what the step did to it', async () => {
  const { D } = await load();
  const r = addressRun();
  const at = (k) => D.dataView(r.events, r.steps, k);
  // the first step: the new address, and the sessions store (only listed so far) empty
  assert.deepEqual(at(0).map((s) => [s.store, s.columns.length, s.rows.length]), [['addresses', 6, 1], ['sessions', 1, 0]]);
  assert.equal(at(0)[0].rows[0].state, 'new');
  assert.deepEqual(at(0)[0].rows[0].cells, ['1', 'Asha Rao', '12 Lake Road', 'Pune', '411001', 'Opposite the temple']);
  // the PATCH changed it; the PUT replaced it, so the landmark is gone
  assert.equal(at(1)[0].rows[0].state, 'changed');
  assert.deepEqual(at(2)[0].rows[0].cells, ['1', '', '', '', '411038', '']);
  // a second address arrives; the first, untouched, rests
  assert.deepEqual(at(3)[0].rows.map((x) => [x.id, x.state]), [['1', null], ['2', 'new']]);
  // removed in the step: still listed, marked; gone after
  assert.deepEqual(at(4)[0].rows.map((x) => [x.id, x.state]), [['1', null], ['2', 'removed']]);
  assert.equal(at(4)[0].rows[1].cells[2].length, 40, 'a long value is cut to one cell');
  // the recorded pilot run: two orders, one per payment
  const pilot = run('pilot');
  const last = D.dataView(pilot.events, pilot.steps, pilot.steps.length - 1);
  assert.equal(last[0].store, 'orders');
  assert.equal(last[0].rows.length, 2);
  // the step list names every store event of the step
  const { t } = await load();
  assert.equal(D.stepList(r.events, r.steps, 4, t('en')).length, 2);
  // a run that stores nothing: no tables (the view says so)
  assert.deepEqual(D.dataView([], [], 0), []);
});

test('the view is registered on the stage and every word it uses exists', async () => {
  const stage = fs.readFileSync(path.join(ROOT, 'client/src/engineering/views/Stage.tsx'), 'utf8');
  assert.match(stage, /'data'/);
  assert.match(stage, /case 'data':/);
  for (const id of ['eng.ui.view.data', 'eng.ui.data.store-title', 'eng.ui.data.id', 'eng.ui.data.none', 'eng.ui.data.empty', 'eng.ui.data.state', 'eng.ui.data.new', 'eng.ui.data.changed', 'eng.ui.data.removed'])
    assert.ok(catalogs.en[id] && catalogs.pseudo[id], id);
});
