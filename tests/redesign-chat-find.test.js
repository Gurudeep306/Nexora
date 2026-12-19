/*
  Search inside one chat (⌘F, docs/redesign/05-social-live-ai.md §8.5): the
  step between hits wraps both ways, the count reads "3 of 12", and only ⌘F or
  Ctrl+F opens it.
*/
const test = require('node:test');
const assert = require('node:assert/strict');

let m;
test.before(async () => {
  m = await import('../client/src/components/social/chat/chatFindRules.ts');
});

test('Enter goes older, Shift+Enter newer, and both wrap', () => {
  assert.equal(m.stepFind(0, 3, 1), 1);
  assert.equal(m.stepFind(2, 3, 1), 0, 'past the oldest back to the newest');
  assert.equal(m.stepFind(0, 3, -1), 2, 'before the newest to the oldest');
  assert.equal(m.stepFind(-1, 3, 1), 0, 'nothing chosen yet: the newest');
  assert.equal(m.stepFind(-1, 3, -1), 2);
  assert.equal(m.stepFind(0, 0, 1), -1, 'no hits: nothing');
});

test('the count says where you are, or that nothing matched', () => {
  assert.equal(m.findLabel(2, 12, 'heap', false), '3 of 12');
  assert.equal(m.findLabel(-1, 4, 'heap', false), '1 of 4');
  assert.equal(m.findLabel(0, 0, 'heap', false), 'No matches');
  assert.equal(m.findLabel(0, 5, 'h', false), '', 'too short to search');
  assert.equal(m.findLabel(0, 5, 'heap', true), '', 'still searching');
});

test('only ⌘F or Ctrl+F opens it', () => {
  const k = (o) => ({ key: 'f', metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...o });
  assert.ok(m.isFindKey(k({ metaKey: true })));
  assert.ok(m.isFindKey(k({ ctrlKey: true, key: 'F' })));
  assert.ok(!m.isFindKey(k({})), 'a plain f types');
  assert.ok(!m.isFindKey(k({ ctrlKey: true, shiftKey: true })));
  assert.ok(!m.isFindKey(k({ metaKey: true, key: 'g' })));
});
