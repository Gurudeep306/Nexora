const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], m = v[1];
const head = new Int32Array(n).fill(-1), to = new Int32Array(m), next = new Int32Array(m), wt = new Float64Array(m);
const indeg = new Int32Array(n);
for (let e = 0; e < m; e++) {
  const a = v[2 + 3 * e] - 1, b = v[3 + 3 * e] - 1;
  to[e] = b; wt[e] = v[4 + 3 * e]; next[e] = head[a]; head[a] = e;
  indeg[b]++;
}
const order = [];                                 // Kahn: tasks with no rule left into them
for (let u = 0; u < n; u++) if (!indeg[u]) order.push(u);
for (let i = 0; i < order.length; i++)
  for (let e = head[order[i]]; e !== -1; e = next[e]) if (--indeg[to[e]] === 0) order.push(to[e]);
const best = new Float64Array(n);                 // sums stay below 2^53
let ans = 0;
for (const u of order) {
  ans = Math.max(ans, best[u]);
  for (let e = head[u]; e !== -1; e = next[e]) if (best[u] + wt[e] > best[to[e]]) best[to[e]] = best[u] + wt[e];
}
console.log(String(ans));
