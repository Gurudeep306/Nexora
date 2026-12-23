const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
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
const best = new Int32Array(n).fill(-1), prev = new Int32Array(n).fill(-1);
best[0] = 1;
for (const u of order) {
  if (best[u] < 0) continue;                      // not reachable from city 1
  for (let e = head[u]; e !== -1; e = next[e]) {
    const b = to[e];
    if (best[u] + 1 > best[b] || (best[u] + 1 === best[b] && u < prev[b])) { best[b] = best[u] + 1; prev[b] = u; }
  }
}
if (best[n - 1] < 0) console.log('IMPOSSIBLE');
else {
  const path = [];
  for (let x = n - 1; x !== -1; x = prev[x]) path.push(x + 1);
  path.reverse();
  console.log(path.length + '\n' + path.join(' '));
}
