const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1], k = data[2 + 3 * m];
const order = Array.from({ length: m }, (_, i) => i);
order.sort((a, b) => data[4 + 3 * a] - data[4 + 3 * b]);
const parent = new Int32Array(n + 1).map((_, i) => i);
const size = new Int32Array(n + 1).fill(1);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
let groups = n;
for (const i of order) {
  let a = find(data[2 + 3 * i]), b = find(data[3 + 3 * i]);
  if (a === b) continue;
  if (groups === k) { console.log(data[4 + 3 * i]); break; }
  if (size[a] < size[b]) [a, b] = [b, a];
  parent[b] = a;
  size[a] += size[b];
  groups--;
}
