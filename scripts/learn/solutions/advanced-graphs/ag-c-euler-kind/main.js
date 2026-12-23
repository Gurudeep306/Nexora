const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const parent = new Int32Array(n + 1).map((_, i) => i);
const find = (x) => {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
};
const deg = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  const u = data[2 + 2 * i], v = data[3 + 2 * i];
  deg[u]++; deg[v]++;
  parent[find(u)] = find(v);
}
let root = -1, odd = 0, joined = true;
for (let v = 1; v <= n; v++) {
  if (!deg[v]) continue;
  odd += deg[v] % 2;
  if (root === -1) root = find(v);
  else if (find(v) !== root) joined = false;
}
console.log(!joined ? 'none' : odd === 0 ? 'circuit' : odd === 2 ? 'path' : 'none');
