const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const edges = [];
for (let i = 0; i < n; i++) edges.push([data[2 + i], 0, i + 1]); // node 0: ground water
for (let i = 0; i < m; i++) edges.push([data[4 + n + 3 * i], data[2 + n + 3 * i], data[3 + n + 3 * i]]);
edges.sort((a, b) => a[0] - b[0]);
const parent = new Int32Array(n + 1).map((_, i) => i);
const size = new Int32Array(n + 1).fill(1);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
let total = 0;
for (const [w, u, v] of edges) {
  let a = find(u), b = find(v);
  if (a === b) continue;
  if (size[a] < size[b]) [a, b] = [b, a];
  parent[b] = a;
  size[a] += size[b];
  total += w;
}
console.log(total);
