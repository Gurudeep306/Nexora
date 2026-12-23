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
for (let i = 0; i < order.length; i++) {
  const a = adj[order[i]];
  for (let e = 0; e < a.length; e += 2) if (--indeg[a[e]] === 0) order.push(a[e]);
}
const cost = new Array(n + 1).fill(0), arrows = new Int32Array(n + 1), seen = new Uint8Array(n + 1);
seen[1] = 1;
for (const u of order) {
  if (!seen[u]) continue;
  const a = adj[u];
  for (let e = 0; e < a.length; e += 2) {
    const v = a[e], c = cost[u] + a[e + 1], k = arrows[u] + 1;
    // compared weight first, then arrows
    if (!seen[v] || c < cost[v] || (c === cost[v] && k < arrows[v])) { cost[v] = c; arrows[v] = k; seen[v] = 1; }
  }
}
console.log(seen[n] ? `${cost[n]} ${arrows[n]}` : '-1');
