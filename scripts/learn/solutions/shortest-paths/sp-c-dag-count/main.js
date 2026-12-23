const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
const indeg = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  adj[data[2 + 3 * i]].push(data[3 + 3 * i], data[4 + 3 * i]);
  indeg[data[3 + 3 * i]]++;
}
const order = [];
for (let v = 1; v <= n; v++) if (indeg[v] === 0) order.push(v);
for (let i = 0; i < order.length; i++) { // Kahn's algorithm
  const a = adj[order[i]];
  for (let e = 0; e < a.length; e += 2) if (--indeg[a[e]] === 0) order.push(a[e]);
}
const MOD = 1000000007;
const d = new Array(n + 1).fill(Infinity), cnt = new Array(n + 1).fill(0);
d[1] = 0;
cnt[1] = 1;
for (const u of order) {
  if (d[u] === Infinity) continue; // not reachable from 1
  const a = adj[u];
  for (let e = 0; e < a.length; e += 2) {
    const v = a[e], nd = d[u] + a[e + 1];
    if (nd < d[v]) { d[v] = nd; cnt[v] = cnt[u]; }
    else if (nd === d[v]) cnt[v] = (cnt[v] + cnt[u]) % MOD;
  }
}
console.log(d[n] === Infinity ? '-1' : `${d[n]} ${cnt[n]}`);
