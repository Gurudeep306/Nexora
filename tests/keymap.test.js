/*
  Nexora Ink 3.7 (docs/redesign/02-shell.md §7): the one keymap. No two
  bindings share keys, single-letter keys stop when turned off, every
  "g <key>" comes from the nav model and goes where it says, and the typing
  guard covers fields, editors and the board.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SRC = path.join(__dirname, '..', 'client', 'src', 'components', 'shell');
const keymap = () => import(pathToFileURL(path.join(SRC, 'keys', 'keymap.ts')).href);
const nav = () => import(pathToFileURL(path.join(SRC, 'nav.ts')).href);

test('no two bindings share a key', async () => {
  const { KEYMAP } = await keymap();
  const seen = new Map();
  for (const b of KEYMAP) {
    for (const k of b.keys) {
      const norm = k.toLowerCase();
      assert.ok(!seen.has(norm), `${k} is bound by both ${seen.get(norm)} and ${b.id}`);
      seen.set(norm, b.id);
    }
  }
  assert.equal(new Set(KEYMAP.map((b) => b.id)).size, KEYMAP.length, 'ids are unique');
});

test('single-letter keys are exactly the bindings without a modifier, and turning them off drops them', async () => {
  const { KEYMAP, activeBindings } = await keymap();
  for (const b of KEYMAP) {
    const hasMod = b.keys.every((k) => /(\$mod|Alt|Control|Meta)\+/.test(k) || /^F\d+$/.test(k));
    assert.equal(b.single, !hasMod, `${b.id}: single is ${b.single}`);
  }
  const on = activeBindings({ singleKeys: true, exam: false, staff: true });
  const off = activeBindings({ singleKeys: false, exam: false, staff: true });
  assert.equal(on.length, KEYMAP.length);
  assert.ok(off.length > 0 && off.every((b) => !b.single), 'only modifier keys remain');
  assert.ok(off.some((b) => b.id === 'sidebar'), '⌘\\ still works with single keys off');
  assert.ok(!off.some((b) => b.id.startsWith('go:')), 'g sequences stop');
  // A test (exam scope) has no shell keys; staff-only places hide from members.
  assert.deepEqual(activeBindings({ singleKeys: true, exam: true, staff: true }), []);
  assert.ok(!activeBindings({ singleKeys: true, exam: false, staff: false }).some((b) => b.id === 'go:admin'));
});

test('every g key comes from the nav model and goes to its place', async () => {
  const { GO_TO, goTarget } = await keymap();
  const { goShortcuts } = await nav();
  const fromNav = goShortcuts(true).map((s) => `${s.key}→${s.to}`).sort();
  const fromKeymap = GO_TO.map((b) => `${b.keys[0].split(' ')[1]}→${goTarget(b.id)}`).sort();
  assert.deepEqual(fromKeymap, fromNav);
  assert.equal(goTarget('go:community'), '/social?tab=messages', 'g m opens Messages');
  assert.equal(goTarget('go:review'), '/gate/review');
});

test('the typing guard covers fields, editors and the board; caps follow the platform', async () => {
  const { isTyping, capsFor, spokenKeys } = await keymap();
  const el = (tag, extra = {}) => ({ tagName: tag, isContentEditable: false, closest: () => null, ...extra });
  assert.equal(isTyping(el('INPUT')), true);
  assert.equal(isTyping(el('TEXTAREA')), true);
  assert.equal(isTyping(el('DIV', { isContentEditable: true })), true);
  assert.equal(isTyping(el('DIV', { closest: (s) => (s.includes('.cm-editor') ? {} : null) })), true);
  assert.equal(isTyping(el('BUTTON')), false);
  assert.equal(isTyping(null), false);
  assert.deepEqual(capsFor(['$mod', 'K'], true), ['⌘', 'K']);
  assert.deepEqual(capsFor(['$mod', 'K'], false), ['Ctrl', 'K']);
  assert.equal(spokenKeys(['G', 'H'], false, true), 'G then H');
  assert.equal(spokenKeys(['$mod', '\\'], true), 'Command Backslash');
});
