const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const MOD = 1000000007;
const n = v[0], m = v[1];
const head = new Int32Array(n).fill(-1), to = new Int32Array(m), next = new Int32Array(m), indeg = new Int32Array(n);
for (let e = 0; e < m; e++) {
  const a = v[2 + 2 * e] - 1, b = v[3 + 2 * e] - 1;
  to[e] = b; next[e] = head[a]; head[a] = e;
  indeg[b]++;
}
const order = [];
for (let u = 0; u < n; u++) if (!indeg[u]) order.push(u);
for (let i = 0; i < order.length; i++)
  for (let e = head[order[i]]; e !== -1; e = next[e]) if (--indeg[to[e]] === 0) order.push(to[e]);
const ways = new Float64Array(n);
ways[0] = 1;
for (const u of order) {
  if (!ways[u]) continue;
  for (let e = head[u]; e !== -1; e = next[e]) ways[to[e]] = (ways[to[e]] + ways[u]) % MOD;   // last step u -> b
}
console.log(String(ways[n - 1]));
