// The Nexus map (client/src/components/nexus/map/model.ts): subjects are
// placed by the depth of their prerequisites, links come from the topics'
// cross-subject prerequisites, loops cannot hang it, and every link path is
// drawn with real numbers.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

let M;
test.before(async () => {
  M = await import(path.join(__dirname, '..', 'client', 'src', 'components', 'nexus', 'map', 'model.ts'));
});

const node = (id, cx = []) => ({ id, n: id, z: 1, p: 0, s: 0, req: [], cx });
const cl = (id, stream, nodes, order = 0) => ({ id, name: id.toUpperCase(), short: id, domain: '', stream, order, engine: null, zones: [], nodes });

test('map: tiers follow the longest prerequisite chain', () => {
  const clusters = [
    cl('a', 'f1', [node('x')]),
    cl('b', 'f1', [node('y', ['a:x'])]),
    cl('c', 'f2', [node('z', ['b:y', 'a:x'])]),
    cl('d', 'f2', [node('w', ['c:z'])]),
  ];
  const streams = [{ id: 'f1', name: 'One', hue: '#000', order: 1 }, { id: 'f2', name: 'Two', hue: '#111', order: 2 }];
  const { fields, byId } = M.buildMap(clusters, streams, new Set(['d:w']));
  assert.deepEqual(['a', 'b', 'c', 'd'].map((id) => byId.get(id).level), [0, 1, 2, 3]);
  assert.deepEqual(byId.get('c').needs.sort(), ['a', 'b']);
  assert.deepEqual(byId.get('a').leads.sort(), ['b', 'c']);
  assert.equal(byId.get('d').due, 1);
  assert.deepEqual(fields.map((f) => f.id), ['f1', 'f2']);
  assert.deepEqual([...M.ancestors(byId, 'd')].sort(), ['a', 'b', 'c']);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 8, 9, 14].map(M.tierOf), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
});

test('map: a loop between subjects does not hang and unknown links are ignored', () => {
  const clusters = [cl('a', 'f', [node('x', ['b:y', 'gone:q'])]), cl('b', 'f', [node('y', ['a:x'])])];
  const { byId, fields } = M.buildMap(clusters, [], new Set());
  assert.ok(byId.get('a').level <= 2 && byId.get('b').level <= 2);
  assert.equal(fields[0].id, '_other');
  assert.deepEqual(byId.get('a').needs, ['b']);
});

test('map: link paths are drawn with real numbers in every direction', () => {
  const box = (x, y) => ({ x, y, w: 200, h: 80 });
  for (const [a, b] of [[box(0, 0), box(224, 300)], [box(448, 0), box(0, 500)], [box(0, 0), box(0, 200)], [box(0, 0), box(224, 0)]]) {
    const d = M.linkPath(a, b, 24, 2);
    assert.match(d, /^M/);
    assert.ok(!/NaN|undefined|Infinity/.test(d), d);
  }
});
