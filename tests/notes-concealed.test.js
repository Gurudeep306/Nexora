// Worked steps and answers stay hidden until they are asked for, on every page that draws lesson blocks.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('steps and answers that are not revealed yet are hidden, whatever wraps them', () => {
  const file = path.join(__dirname, '..', 'client', 'src', 'gate', 'notes', 'notes.css');
  const css = fs.readFileSync(file, 'utf8').replace(/\/\*[^]*?\*\//g, '');
  const rule = /([^{}]*)\[data-concealed\]\s*\{\s*display:\s*none;?\s*\}/.exec(css);
  assert.ok(rule, 'notes.css hides [data-concealed]');
  // The reader, the Questions tab and the older pages use different wrappers, so the rule may name none.
  assert.equal(rule[1].trim(), ':root');
});
