/*
  Typing a program in the code box: every letter arrives, and Enter after a
  colon starts a new line. The editor types into a plain div (its
  "native-edit-context"), not a TEXTAREA, so a page shortcut that only looks
  for fields takes f, [ and ] away from the student.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SRC = path.join(__dirname, '..', 'client', 'src');
const load = (file) => import(pathToFileURL(path.join(SRC, file)).href);

test("the code editor's own typing div counts as typing", async () => {
  const { isTyping } = await load('components/shell/keys/keymap.ts');
  const inside = (selector) => ({
    tagName: 'DIV',
    isContentEditable: false,
    closest: (s) => (s.split(',').some((x) => x.trim() === selector) ? {} : null),
  });
  assert.equal(isTyping(inside('.monaco-editor')), true);
  assert.equal(isTyping(inside('.cm-editor')), true);
  assert.equal(isTyping(inside('.viz-player')), false);
});

test('the reader and the shell ask isTyping before a single key does anything', () => {
  const files = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const full = path.join(dir, e.name);
      return e.isDirectory() ? files(full) : /\.tsx?$/.test(e.name) ? [full] : [];
    });
  const own = [...files(path.join(SRC, 'components', 'reader')), ...files(path.join(SRC, 'components', 'shell'))]
    .filter((f) => !f.endsWith(path.join('keys', 'keymap.ts')))
    .filter((f) => /INPUT\|TEXTAREA/.test(fs.readFileSync(f, 'utf8')) && !fs.readFileSync(f, 'utf8').includes('.monaco-editor'))
    .map((f) => path.relative(SRC, f));
  assert.deepEqual(own, [], 'use isTyping from components/shell/keys/keymap.ts');
  for (const f of ['components/reader/panels.ts', 'components/reader/ink/focus.ts', 'components/reader/ink/InkOutline.tsx', 'components/shell/InkShell.tsx'])
    assert.match(fs.readFileSync(path.join(SRC, f), 'utf8'), /isTyping\(e\.target\)/, f);
});

test('a colon that ends a line, or a comparison, does not open the suggestion list', async () => {
  const { opensMembers } = await load('components/solve/suggestRules.ts');
  for (const s of ['while n > 0:', 'else:', 'case 1:', 'public:', 'if (a >', 'd = {"a":']) assert.equal(opensMembers(s), false, s);
  for (const s of ['xs.', 'node->', 'std::']) assert.equal(opensMembers(s), true, s);
  const editor = fs.readFileSync(path.join(SRC, 'components', 'solve', 'CodeEditor.tsx'), 'utf8');
  assert.match(editor, /CompletionTriggerKind\.TriggerCharacter && !opensMembers\(before\)/);
});

test('text that comes back late from the page is not written over newer typing', async () => {
  const { ownEcho } = await load('components/solve/ownEcho.ts');
  const echo = ownEcho();
  for (const s of ['p', 'pu', 'pub', 'publ']) echo.sent(s);
  assert.equal(echo.isOwn('pu'), true, 'a late echo is known');
  assert.equal(echo.isOwn('publ'), true, 'echoes may be skipped');
  assert.equal(echo.isOwn('pu'), false, 'an old text that comes again is from outside');
  assert.equal(echo.isOwn('a template'), false);
  echo.sent('x');
  echo.forget();
  assert.equal(echo.isOwn('x'), false);
});

test('Enter starts a new line while the list is open; Tab takes a suggestion', () => {
  const editor = fs.readFileSync(path.join(SRC, 'components', 'solve', 'CodeEditor.tsx'), 'utf8');
  assert.match(editor, /selectionMode: 'never'/);
  assert.match(editor, /id: 'nexora\.takeSuggestion'/);
  assert.doesNotMatch(editor, /\n\s+value=\{value\}\n\s+onChange=\{\(v\)/, 'the editor gets outside text through take(), not as value');
});
