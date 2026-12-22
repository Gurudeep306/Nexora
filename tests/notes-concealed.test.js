// Worked steps and answers stay hidden until the reader asks for them, in every wrapper that draws lesson blocks.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', 'client', 'src', f), 'utf8');

test('the lesson reader hides steps and answers that are not revealed yet', () => {
  const css = read('gate/notes/notes.css').replace(/\/\*[^]*?\*\//g, '');
  const rule = /([^{}]*)\[data-concealed\]\s*\{\s*display:\s*none;?\s*\}/.exec(css);
  assert.ok(rule, 'notes.css hides [data-concealed]');
  assert.match(read('pages/gate/notes/InkNotesReader.tsx'), /className="rf-prose/);
  assert.match(read('gate/notes/ui.tsx'), /notes-root/);
  for (const wrapper of ['.notes-root', '.rf-prose']) assert.ok(rule[1].includes(wrapper), `${wrapper} hides them`);
});
