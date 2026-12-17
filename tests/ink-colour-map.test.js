'use strict';
/*
  The board and the pad keep five inks (plan 05 §25–§26,
  client/src/pages/hand/inks.ts). Old pages were drawn in ten colours; every
  old id still draws in one of the five, so saved strokes keep a colour.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'pages', 'hand', 'inks.ts')).href);

test('five inks: Ink and the four token pairs', async () => {
  const { INKS } = await load();
  assert.deepEqual(INKS.map((x) => x.id), ['ink', 'blue', 'red', 'green', 'amber']);
  for (const k of INKS) for (const v of [k.light, k.dark]) assert.match(v, /^#[0-9A-F]{6}$/);
  // The plan's pairs (link, err, ok, warn).
  assert.deepEqual(INKS.slice(1).map((x) => [x.light, x.dark]), [['#2855AD', '#87B3F4'], ['#BA2840', '#F16F7E'], ['#14764A', '#5ECA91'], ['#976213', '#EBB75B']]);
});

test('every colour the pad ever saved maps to one of the five', async () => {
  const { inkOf, OLD_INK } = await load();
  // The ten colours of the pad today (client/src/pages/hand/ink.ts COLORS).
  const src = fs.readFileSync(path.join(ROOT, 'client', 'src', 'pages', 'hand', 'ink.ts'), 'utf8');
  const from = src.indexOf('export const COLORS');
  const block = src.slice(from, src.indexOf('\n]', from));
  const old = [...block.matchAll(/id: '([a-z]+)'/g)].map((m) => m[1]);
  assert.ok(old.length >= 10, 'read the old colours');
  for (const id of old) assert.ok(OLD_INK[id], `${id} has a new ink`);
  assert.equal(inkOf('orange').id, 'amber');
  assert.equal(inkOf('purple').id, 'blue');
  assert.equal(inkOf('teal').id, 'green');
  assert.equal(inkOf('yellow').id, 'amber');
  assert.equal(inkOf('pink').id, 'red');
  assert.equal(inkOf('grey').id, 'ink');
  assert.equal(inkOf('BLUE').id, 'blue');
  assert.equal(inkOf('').id, 'ink');
  assert.equal(inkOf(undefined).id, 'ink');
  assert.equal(inkOf('#ff00ff').id, 'ink', 'anything unknown draws in Ink');
});

test('dark paper uses the dark value, except on PDF and photo pages; the highlighter blends', async () => {
  const { inkColour, highlighter } = await load();
  assert.equal(inkColour('red', 'light'), '#BA2840');
  assert.equal(inkColour('red', 'dark'), '#F16F7E');
  assert.equal(inkColour('red', 'dark', true), '#BA2840', 'ink on a PDF page keeps its light colour');
  assert.equal(inkColour('ink', 'dark'), '#E8E9EC');
  assert.deepEqual(highlighter('light'), { alpha: 0.35, blend: 'multiply' });
  assert.deepEqual(highlighter('dark'), { alpha: 0.35, blend: 'screen' });
  assert.deepEqual(highlighter('dark', true), { alpha: 0.35, blend: 'multiply' });
});
