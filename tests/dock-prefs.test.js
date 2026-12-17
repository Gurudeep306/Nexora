/*
  Dock settings: the v5 upgrade moves an untouched old default to the
  shorter default pin list, and never touches a Dock someone customised.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const store = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'components', 'layout', 'dockStore.ts')).href);

const OLD = ['hub', 'problems', 'contests', 'nexus', 'learn', 'analytics', 'social', 'live', 'submissions', 'bookmarks', 'explore', 'search'];

test('an untouched old default moves to the short default', async () => {
  const { sanitizeDock, DEFAULT_DOCK } = await store();
  const out = sanitizeDock({ v: 4, pinned: OLD });
  assert.deepEqual(out.pinned, DEFAULT_DOCK.pinned);
  assert.equal(out.v, 9);
  // Order does not matter: the same set is still the untouched default.
  assert.deepEqual(sanitizeDock({ v: 4, pinned: [...OLD].reverse() }).pinned, DEFAULT_DOCK.pinned);
});

test('a customised Dock keeps its pins', async () => {
  const { sanitizeDock } = await store();
  // (Search left the Dock in v9: the top bar has it.)
  const noSearch = (a) => a.filter((id) => id !== 'search');
  assert.deepEqual(sanitizeDock({ v: 4, pinned: ['hub', 'live', 'search'] }).pinned, ['hub', 'live']);
  assert.deepEqual(sanitizeDock({ v: 4, pinned: [...OLD, 'profile'] }).pinned, noSearch([...OLD, 'profile']));
  // Once on v5, even the old list is a choice and stays.
  assert.deepEqual(sanitizeDock({ v: 5, pinned: OLD }).pinned, noSearch(OLD));
});

test('the default is short and every pin exists', async () => {
  const { DEFAULT_DOCK, DOCK_BY_ID } = await store();
  assert.ok(DEFAULT_DOCK.pinned.length <= 8);
  for (const id of DEFAULT_DOCK.pinned) assert.ok(DOCK_BY_ID.has(id), id);
});

test('v6: magnification turns on once, then stays a choice; Recents defaults on', async () => {
  const { sanitizeDock, DEFAULT_DOCK } = await store();
  assert.equal(DEFAULT_DOCK.magnify, true);
  assert.equal(DEFAULT_DOCK.recents, true);
  assert.equal(sanitizeDock({ v: 5, pinned: ['hub'], magnify: false }).magnify, true);
  assert.equal(sanitizeDock({ v: 6, pinned: ['hub'], magnify: false }).magnify, false);
  assert.equal(sanitizeDock({ v: 6, pinned: ['hub'], recents: false }).recents, false);
});

test('v7: an untouched v6 Dock gets GATE pinned; a customised one keeps its pins', async () => {
  const { sanitizeDock, DEFAULT_DOCK } = await store();
  const v6 = ['hub', 'learn', 'problems', 'nexus', 'contests', 'social', 'search'];
  assert.ok(DEFAULT_DOCK.pinned.includes('gate'));
  assert.deepEqual(sanitizeDock({ v: 6, pinned: v6 }).pinned, DEFAULT_DOCK.pinned);
  assert.deepEqual(sanitizeDock({ v: 6, pinned: ['hub', 'nexus'] }).pinned, ['hub', 'nexus']);
  assert.equal(sanitizeDock({ v: 6, pinned: v6 }).v, 9);
});

test('v9: no repeated icons: PYQs fold into GATE, Search and Messages leave', async () => {
  const { sanitizeDock, DEFAULT_DOCK, DOCK_ITEMS } = await store();
  for (const id of ['search', 'messages', 'pyqs']) {
    assert.ok(!DEFAULT_DOCK.pinned.includes(id), id);
    assert.ok(!DOCK_ITEMS.some((i) => i.id === id), `${id} is not offered`);
  }
  const v8 = ['hub', 'learn', 'gate', 'pyqs', 'problems', 'contests', 'social', 'search'];
  assert.deepEqual(sanitizeDock({ v: 8, pinned: v8 }).pinned, ['hub', 'learn', 'gate', 'problems', 'contests', 'social']);
  // PYQs without GATE becomes GATE, in the same place.
  assert.deepEqual(sanitizeDock({ v: 8, pinned: ['hub', 'pyqs', 'live'] }).pinned, ['hub', 'gate', 'live']);
  assert.deepEqual(sanitizeDock({ v: 8, pinned: ['hub', 'messages'] }).pinned, ['hub']);
  // A Dock left with nothing gets the default.
  assert.deepEqual(sanitizeDock({ v: 8, pinned: ['search'] }).pinned, DEFAULT_DOCK.pinned);
});

test('Nexora Engineering: pinned for new members; a Dock someone already has keeps its pins', async () => {
  const { sanitizeDock, DEFAULT_DOCK, DOCK_BY_ID } = await store();
  assert.ok(DEFAULT_DOCK.pinned.includes('engineering'));
  assert.equal(DOCK_BY_ID.get('engineering').to, '/engineering');
  // a saved v9 Dock is the member's own arrangement: nothing is added to it
  const mine = ['hub', 'learn', 'gate', 'problems', 'contests', 'social'];
  assert.deepEqual(sanitizeDock({ v: 9, pinned: mine }).pinned, mine);
  // a new member's Dock (the default, saved once) keeps Engineering
  assert.deepEqual(sanitizeDock({ v: 9, pinned: DEFAULT_DOCK.pinned }).pinned, DEFAULT_DOCK.pinned);
});
