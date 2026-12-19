/*
  Nexora Ink 3.2 (docs/redesign/02-shell.md §14, §21.1): the undo stack, the
  mutate core (optimistic update, rollback, retry with the same key, Undo),
  and the shared page states.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SRC = path.join(__dirname, '..', 'client', 'src');
const load = (rel) => import(pathToFileURL(path.join(SRC, rel)).href);
const read = (rel) => fs.readFileSync(path.join(SRC, rel), 'utf8');

test('undo stack: newest first, at most 20, redo where supported', async () => {
  const { createUndoStack, UNDO_LIMIT } = await load('lib/undoStack.ts');
  assert.equal(UNDO_LIMIT, 20);
  const s = createUndoStack();
  const log = [];
  for (let i = 0; i < 25; i++) s.push({ id: `e${i}`, label: `L${i}`, undo: () => log.push(`undo ${i}`), redo: i === 24 ? () => log.push('redo 24') : undefined });
  assert.equal(s.size(), 20);
  assert.equal(s.has('e4'), false, 'the oldest fell off');
  assert.equal(s.undo().id, 'e24');
  assert.deepEqual(log, ['undo 24']);
  assert.equal(s.canRedo(), true);
  assert.equal(s.redo().id, 'e24');
  assert.deepEqual(log, ['undo 24', 'redo 24']);
  assert.equal(s.peek().id, 'e24');
  // Undo by id from the toast's button.
  assert.equal(s.undo('e10').id, 'e10');
  assert.equal(s.undo('missing'), null);
});

test('undo stack: a deferred delete reaches the server only when its toast ends without Undo', async () => {
  const { createUndoStack } = await load('lib/undoStack.ts');
  const s = createUndoStack();
  const calls = [];
  s.push({ id: 'a', label: 'Deleted A', undo: () => calls.push('show A'), commit: () => calls.push('DELETE A') });
  s.push({ id: 'b', label: 'Deleted B', undo: () => calls.push('show B'), commit: () => calls.push('DELETE B') });
  s.undo('a');
  s.settle('a'); // the dismissed toast of an undone entry does nothing
  assert.deepEqual(calls, ['show A']);
  s.settle('b');
  assert.deepEqual(calls, ['show A', 'DELETE B']);
  assert.equal(s.has('b'), false, 'a committed delete is no longer undoable here');
  s.settle('b');
  assert.equal(calls.filter((c) => c === 'DELETE B').length, 1, 'committed once');
});

test('undo stack: leaving the page saves pending deferred actions; overflow commits the dropped one', async () => {
  const { createUndoStack } = await load('lib/undoStack.ts');
  const s = createUndoStack(2);
  const calls = [];
  s.push({ id: 'a', label: 'A', undo() {}, commit: () => calls.push('A') });
  s.push({ id: 'b', label: 'B', undo() {} });
  s.push({ id: 'c', label: 'C', undo() {}, commit: () => calls.push('C') });
  assert.deepEqual(calls, ['A']);
  s.flush();
  assert.deepEqual(calls, ['A', 'C']);
  assert.equal(s.size(), 1);
});

test('redo chord: ⇧⌘Z and Ctrl+Y, never plain ⌘Z', async () => {
  const { isRedoChord } = await load('lib/undoStack.ts');
  assert.equal(isRedoChord({ key: 'z', metaKey: true, ctrlKey: false, shiftKey: true }), true);
  assert.equal(isRedoChord({ key: 'Z', metaKey: false, ctrlKey: true, shiftKey: true }), true);
  assert.equal(isRedoChord({ key: 'y', metaKey: false, ctrlKey: true }), true);
  assert.equal(isRedoChord({ key: 'z', metaKey: true, ctrlKey: false }), false);
  assert.equal(isRedoChord({ key: 'z', metaKey: true, ctrlKey: false, shiftKey: true, altKey: true }), false);
});

function fakeCache(initial) {
  const m = new Map(Object.entries(initial));
  return { m, read: (k) => (m.has(k) ? m.get(k) : null), write: (k, v) => (v === null ? m.delete(k) : m.set(k, v)) };
}

test('mutate: the cache changes at once and stays on success; Undo is offered', async () => {
  const { createMutate } = await load('lib/mutateCore.ts');
  const cache = fakeCache({ '/api/bookmarks': [1, 2, 3] });
  const undos = [];
  const mutate = createMutate({ read: cache.read, write: cache.write, offerUndo: (label) => undos.push(label) });
  let seen;
  const pending = mutate({
    key: '/api/bookmarks',
    optimistic: (list) => list.filter((x) => x !== 2),
    request: async (req) => {
      seen = req;
      assert.deepEqual(cache.read('/api/bookmarks'), [1, 3], 'optimistic before the server answers');
      return { ok: true };
    },
    undo: { label: 'Removed 2', run() {} },
  });
  const r = await pending;
  assert.equal(r.ok, true);
  assert.deepEqual(cache.read('/api/bookmarks'), [1, 3]);
  assert.match(seen.idempotencyKey, /^[A-Za-z0-9_.:-]{8,128}$/);
  assert.equal(seen.headers['Idempotency-Key'], seen.idempotencyKey);
  assert.deepEqual(undos, ['Removed 2']);
});

test('mutate: a forced 500 rolls back, and Retry sends the same Idempotency-Key', async () => {
  const { createMutate } = await load('lib/mutateCore.ts');
  const cache = fakeCache({ k: { done: false } });
  const mutate = createMutate({ read: cache.read, write: cache.write, offerUndo() {} });
  const keys = [];
  let fail = true;
  const r = await mutate({
    key: 'k',
    optimistic: () => ({ done: true }),
    request: async ({ idempotencyKey }) => {
      keys.push(idempotencyKey);
      if (fail) throw Object.assign(new Error('Request failed (500)'), { status: 500 });
      return 'saved';
    },
  });
  assert.equal(r.ok, false);
  assert.equal(r.status, 500);
  assert.equal(r.error, "Couldn't save. The server had a problem.");
  assert.deepEqual(cache.read('k'), { done: false }, 'rolled back');
  fail = false;
  const again = await r.retry();
  assert.equal(again.ok, true);
  assert.equal(again.value, 'saved');
  assert.equal(keys.length, 2);
  assert.equal(keys[0], keys[1], 'the retry is the same write');
  assert.deepEqual(cache.read('k'), { done: true });
});

test('mutate: error sentences are specific', async () => {
  const { saveErrorMessage } = await load('lib/mutateCore.ts');
  assert.equal(saveErrorMessage({ status: 0 }).message, "Couldn't save. Check your connection.");
  assert.equal(saveErrorMessage({ status: 409 }).message, 'Still saving. Try again in a moment.');
  assert.equal(saveErrorMessage({ status: 400, message: 'Title is too long' }).message, 'Title is too long');
  assert.equal(saveErrorMessage(new Error('x')).message, "Couldn't save.");
});

test('page states: the shared parts exist and reuse the kit', () => {
  for (const f of ['Empty', 'Delayed', 'Skeletons', 'ErrorRow', 'Spinner']) {
    assert.ok(fs.existsSync(path.join(SRC, 'components', 'page', `${f}.tsx`)), f);
  }
  assert.match(read('components/page/Empty.tsx'), /from '@\/components\/sc\/empty-state'/);
  assert.match(read('components/page/Delayed.tsx'), /from '@\/components\/sc\/delayed'/);
  assert.match(read('components/page/Skeletons.tsx'), /from '@\/components\/sc\/skeleton'/);
  assert.match(read('components/page/Spinner.tsx'), /from '@\/components\/sc\/spinner'/);
  const empty = read('components/sc/empty-state.tsx');
  for (const kind of ['first-use', 'no-results', 'cleared', 'off']) assert.ok(empty.includes(`"${kind}"`), kind);
  assert.match(empty, /"You're all caught up\."/);
  assert.match(empty, /matches\.slice\(0, 3\)/);
  // Errors are inline, never toasts.
  assert.doesNotMatch(read('components/page/ErrorRow.tsx'), /sonner|toast\(/);
  assert.doesNotMatch(read('lib/mutateCore.ts'), /sonner|toast\(/);
  // The older ui parts render the new ones (Ink is the only look, 13b).
  const old = read('components/ui/EmptyState.tsx');
  assert.match(old, /return \(\s*<Suspense fallback=\{null\}>\s*<Empty /);
  assert.match(old, /return \(\s*<Suspense fallback=\{.*\}>\s*<ErrorRow /);
  assert.doesNotMatch(old, /useInk|isJournalKit/, 'no old-look branch is left');
  // ...loaded on demand, so they stay out of members' first load (budget.mjs).
  for (const part of ['Empty', 'ErrorRow', 'Skeletons']) assert.match(old, new RegExp(`lazy\\(\\(\\) => import\\('@/components/page/${part}'\\)`), part);
  // The kit's skeleton pulses without a shimmer gradient.
  const css = read('styles/ink-kit.css');
  assert.match(css, /\[data-slot='skeleton'\] \{[^}]*animation: ink-skeleton 1\.2s/);
});

test('toasts: undo, event and blocked only; success and info are quiet under Ink', () => {
  const api = read('components/shell/feedback/toast.ts');
  for (const name of ['undo(', 'event(', 'blocked(']) assert.ok(api.includes(name), name);
  assert.doesNotMatch(api, /\bsuccess\(|\berror\(/);
  const compat = read('components/ui/Toast.tsx');
  assert.match(compat, /kind === 'success' \|\| kind === 'info'/);
  assert.match(compat, /<ShellToaster \/>/);
  // Only one toaster listens for ⌘Z.
  assert.match(read('components/sc/sonner.tsx'), /if \(named\) return/);
});
