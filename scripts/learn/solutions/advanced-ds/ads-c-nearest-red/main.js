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
const m = second;
const anc = Array.from({ length: n + 1 }, () => []);   // [centroid ancestor, distance]
const pieces = [1];
while (pieces.length) {
  const c = centroidOf(pieces.pop());
  const [vs, ds] = bfs(c, 0, 0);                   // BFS from c over its piece
  for (let i = 0; i < vs.length; i++) anc[vs[i]].push(c, ds[i]);
  removed[c] = 1;
  for (const u of adj[c]) if (!removed[u]) pieces.push(u);
}
const INF = 1e9;
const best = new Int32Array(n + 1).fill(INF);      // best[c]: nearest red node to centroid c
const paint = (v) => { const a = anc[v]; for (let i = 0; i < a.length; i += 2) if (a[i + 1] < best[a[i]]) best[a[i]] = a[i + 1]; };
paint(1);
const out = [];
for (let k = 0; k < m; k++) {
  const t = data[p++], v = data[p++];
  if (t === 1) paint(v);
  else {
    const a = anc[v];
    let r = INF;
    for (let i = 0; i < a.length; i += 2) r = Math.min(r, best[a[i]] + a[i + 1]);
    out.push(r);
  }
}
if (out.length) console.log(out.join('\n'));
