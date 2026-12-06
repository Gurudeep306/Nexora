const test = require('node:test');
const assert = require('node:assert/strict');
let library, schema, frames;
test.before(async () => {
  library = await import('../client/src/viz/library.ts');
  schema = await import('../client/src/viz/schema.ts');
  frames = await import('../client/src/viz/frames.ts');
});
test('catalog lookup and chapter composition return valid independent documents', () => {
  assert.equal(library.findAnimations().length, 49);
  assert.ok(library.findAnimations('tree').length > 1);
  assert.ok(library.findAnimations('sql').some((t) => t.id === 'sql-join'));
  const chapter = library.chapterAnimations({ title: 'Trees', scenes: [{ template: 'binary-tree-dfs' }] });
  assert.deepEqual(schema.validateVizSpec(chapter.scenes[0]), []);
  chapter.scenes[0].title = 'Changed';
  assert.notEqual(library.getAnimation('binary-tree-dfs').title, 'Changed');
  assert.throws(() => library.getAnimation('unknown'), /Unknown animation/);
});
test('generated binary search agrees with actual input for hits, misses and duplicates', () => {
  for (const values of [[3,7,9,14,21,26,32], [1], [1,1,1,3], [-4,-2,0,2]]) {
    for (const target of [...values, -10, 100]) {
      const spec = library.binarySearchAnimation(values, target);
      assert.deepEqual(schema.validateVizSpec(spec), []);
      const last = frames.buildFrames(spec).at(-1);
      const found = last.elements.filter((el) => el.type === 'box' && el.tone === 'success');
      assert.equal(found.length > 0, values.includes(target));
      if (found.length) assert.equal(Number(found[0].label), target);
      else assert.match(last.caption, /not present/);
    }
  }
  assert.throws(() => library.binarySearchAnimation([2,1], 1), /sorted/);
  assert.throws(() => library.binarySearchAnimation([], 1), /sorted/);
  assert.throws(() => library.binarySearchAnimation([1], NaN), /finite/);
});
