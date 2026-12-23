'use strict';
// Buttons that seemed dead (2026-12-21): a menu trigger that swallowed the click's
// event and crashed (Repost), actions whose only answer was a silenced message
// (Share, Copy link, Report), and controls hidden under other controls.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, '..', 'client', 'src');
const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');
function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.tsx?$/.test(e.name)) yield p;
  }
}

test('a post\'s action button hands the event on, so it can open the Repost menu', () => {
  const card = read('components/social/feed/PostCard.tsx');
  const action = card.slice(card.indexOf('const Action = forwardRef'));
  assert.match(action, /onClick\?\.\(e\)/);
  assert.doesNotMatch(action.slice(0, action.indexOf('function Burst')), /onClick\?\.\(\)/);
});

test('copying a link always says so: never through the silent success()', () => {
  const silent = [];
  for (const f of walk(SRC)) {
    const rel = path.relative(SRC, f);
    if (/^pages\/kit\//.test(rel)) continue;
    if (/toast\.success\(['"`](Link )?[Cc]opied/.test(fs.readFileSync(f, 'utf8')) && /useToast\(\)/.test(fs.readFileSync(f, 'utf8'))) silent.push(rel);
  }
  assert.deepEqual(silent, []);
  assert.match(read('components/ui/Toast.tsx'), /done: \(t, d\) => void sonner\(/);
});

test('the admin console never answers an action with a message nobody sees', () => {
  const silent = [];
  for (const f of walk(path.join(SRC, 'components', 'admin'))) {
    if (/\btoast\.(success|info)\(/.test(fs.readFileSync(f, 'utf8'))) silent.push(path.relative(SRC, f));
  }
  assert.deepEqual(silent, []);
});

test('the editor\'s zoom button has its own place, and Esc closes the editor\'s panels', () => {
  assert.match(read('components/solve/ink/solve-ink.css'), /\.sv-editor:has\(> \.sv-editor-zoom\) \[data-editor-bar\] \{ padding-inline-end/);
  const editor = read('components/solve/CodeEditor.tsx');
  assert.match(editor, /data-editor-bar=""/);
  assert.match(editor, /const panelOpen = cheatOpen \|\| snipOpen \|\| settingsOpen \|\| helpOpen/);
});

test('a table becomes a list by the room it has, not by the window', () => {
  const table = read('components/sc/data-table.tsx');
  assert.match(table, /new ResizeObserver\(measure\)/);
  assert.doesNotMatch(table, /matchMedia/);
});
