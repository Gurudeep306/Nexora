const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const parent = new Int32Array(n + 1).map((_, i) => i);
const size = new Int32Array(n + 1).fill(1);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
let best = 1;
const out = [];
for (let i = 0; i < m; i++) {
  let a = find(data[2 + 2 * i]), b = find(data[3 + 2 * i]);
  if (a !== b) {
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a;
    size[a] += size[b];
    best = Math.max(best, size[a]);
  }
  out.push(best);
}
console.log(out.join(' '));
