const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const parent = new Int32Array(n + 1).map((_, i) => i);
const size = new Int32Array(n + 1).fill(1);
let groups = n;
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
function unite(a, b) {
  a = find(a); b = find(b);
  if (a === b) return false;
  if (size[a] < size[b]) [a, b] = [b, a];
  parent[b] = a;
  size[a] += size[b];
  groups--;
  return true;
}
const rest = [];
for (let i = 0; i < m; i++) {
  const u = data[2 + 4 * i], v = data[3 + 4 * i], w = data[4 + 4 * i], b = data[5 + 4 * i];
  if (b === 1) unite(u, v); // already built: free
  else rest.push([w, u, v]);
}
rest.sort((x, y) => x[0] - y[0]);
let total = 0;
for (const [w, u, v] of rest) if (unite(u, v)) total += w;
console.log(groups === 1 ? total : -1);
