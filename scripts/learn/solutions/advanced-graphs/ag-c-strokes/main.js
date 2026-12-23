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
const odd = new Int32Array(n + 1), used = new Uint8Array(n + 1);
for (let v = 1; v <= n; v++) if (deg[v]) { used[find(v)] = 1; odd[find(v)] += deg[v] % 2; }
let ans = 0;
for (let r = 1; r <= n; r++) if (used[r]) ans += Math.max(1, odd[r] >> 1);
console.log(ans);
