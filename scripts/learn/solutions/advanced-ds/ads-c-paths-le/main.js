const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], second = data[p++];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < n - 1; i++) { const a = data[p++], b = data[p++]; adj[a].push(b); adj[b].push(a); }
const removed = new Uint8Array(n + 1), sz = new Int32Array(n + 1), bpar = new Int32Array(n + 1);
function centroidOf(start) {                       // iterative: BFS, sizes, then walk
  const order = [start];
  bpar[start] = 0;
  for (let i = 0; i < order.length; i++) {
    const v = order[i];
    for (const u of adj[v]) if (u !== bpar[v] && !removed[u]) { bpar[u] = v; order.push(u); }
  }
  for (let i = order.length - 1; i >= 0; i--) {
    const v = order[i];
    let s = 1;
    for (const u of adj[v]) if (u !== bpar[v] && !removed[u]) s += sz[u];
    sz[v] = s;
  }
  const total = order.length;
  let c = start;
  for (;;) {                                       // towards a part bigger than half
    let next = 0;
    for (const u of adj[c]) if (u !== bpar[c] && !removed[u] && sz[u] > total / 2) next = u;
    if (!next) return c;
    c = next;
  }
}
function bfs(v0, p0, d0) {                         // [nodes, distances from the centroid]
  const vs = [v0], ps = [p0], ds = [d0];
  for (let i = 0; i < vs.length; i++) {
    const v = vs[i];
    for (const w of adj[v]) if (w !== ps[i] && !removed[w]) { vs.push(w); ps.push(v); ds.push(ds[i] + 1); }
  }
  return [vs, ds];
}
const k = second;
function pairsWithin(ds) {                         // pairs i < j with ds[i] + ds[j] <= k
  ds.sort((x, y) => x - y);
  let i = 0, j = ds.length - 1, t = 0;
  while (i < j) {
    if (ds[i] + ds[j] <= k) { t += j - i; i++; }
    else j--;
  }
  return t;
}
let total = 0;
const pieces = [1];
while (pieces.length) {
  const c = centroidOf(pieces.pop());
  const all = [0];                                 // the centroid itself, depth 0
  for (const u of adj[c]) {
    if (removed[u]) continue;
    const [, ds] = bfs(u, c, 1);
    for (const d of ds) all.push(d);
    total -= pairsWithin(ds);                      // both ends in one branch: not through c
  }
  total += pairsWithin(all);
  removed[c] = 1;
  for (const u of adj[c]) if (!removed[u]) pieces.push(u);
}
console.log(String(total));
