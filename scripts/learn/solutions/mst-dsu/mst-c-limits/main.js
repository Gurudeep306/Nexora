const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const es = Array.from({ length: m }, (_, i) => i).sort((a, b) => data[4 + 3 * a] - data[4 + 3 * b]);
const q = data[2 + 3 * m], base = 3 + 3 * m;
const qs = Array.from({ length: q }, (_, i) => i).sort((a, b) => data[base + 3 * a + 2] - data[base + 3 * b + 2]);
const parent = new Int32Array(n + 1).map((_, i) => i);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
const ans = new Array(q).fill('0');
let j = 0;
for (const i of qs) { // smallest limit first
  const L = data[base + 3 * i + 2];
  while (j < m && data[4 + 3 * es[j]] < L) { // add every road lighter than L
    const x = find(data[2 + 3 * es[j]]), y = find(data[3 + 3 * es[j]]);
    if (x !== y) parent[x] = y;
    j++;
  }
  if (find(data[base + 3 * i]) === find(data[base + 3 * i + 1])) ans[i] = '1';
}
console.log(ans.join(''));
