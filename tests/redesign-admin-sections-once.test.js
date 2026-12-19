/*
  The admin console draws each section once (pages/AdminPage.tsx). A merge
  once left Moderation and Server health drawn twice, old and new together:
  every `{current?.id === '<id>' && …}` line must be unique per section.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('every admin section is drawn by one line', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'client', 'src', 'pages', 'AdminPage.tsx'), 'utf8');
  const ids = [...src.matchAll(/\{current\?\.id === '([a-z-]+)' &&/g)].map((m) => m[1]);
  assert.ok(ids.length >= 10, 'the section lines were found');
  const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(twice, [], `drawn more than once: ${twice.join(', ')}`);
});
