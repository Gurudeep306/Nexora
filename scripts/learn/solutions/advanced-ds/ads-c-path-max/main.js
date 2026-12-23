const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
const val = [0];
for (let v = 1; v <= n; v++) val.push(data[p++]);
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < n - 1; i++) { const a = data[p++], b = data[p++]; adj[a].push(b); adj[b].push(a); }
// heavy-light decomposition from root 1, without recursion
const par = new Int32Array(n + 1), depth = new Int32Array(n + 1), order = [1];
par[1] = 1;
for (let i = 0; i < order.length; i++) {           // BFS: parents before children
  const v = order[i];
  for (const u of adj[v]) if (u !== par[v]) { par[u] = v; depth[u] = depth[v] + 1; order.push(u); }
}
const sz = new Int32Array(n + 1).fill(1);
for (let i = n - 1; i > 0; i--) sz[par[order[i]]] += sz[order[i]];
const heavy = new Int32Array(n + 1);
for (const v of order)                             // heavy child = biggest subtree
  for (const u of adj[v]) if (u !== par[v] && (!heavy[v] || sz[u] > sz[heavy[v]])) heavy[v] = u;
const head = new Int32Array(n + 1), pos = new Int32Array(n + 1), stack = [1];
let cur = 0;
while (stack.length) {                             // each popped node starts a chain
  const h = stack.pop();
  for (let v = h; v; v = heavy[v]) {
    head[v] = h; pos[v] = cur++;
    for (const u of adj[v]) if (u !== par[v] && u !== heavy[v]) stack.push(u);
  }
}
function forPath(u, v, f) {                        // calls f(l, r) for each position range of the path
  while (head[u] !== head[v]) {
    if (depth[head[u]] < depth[head[v]]) [u, v] = [v, u];
    f(pos[head[u]], pos[u]);
    u = par[head[u]];
  }
  if (depth[u] > depth[v]) [u, v] = [v, u];
  f(pos[u], pos[v]);
}
let size = 1;
while (size < n) size *= 2;
const seg = new Float64Array(2 * size).fill(-1);   // iterative max segment tree over positions
for (let v = 1; v <= n; v++) seg[size + pos[v]] = val[v];
for (let i = size - 1; i > 0; i--) seg[i] = Math.max(seg[2 * i], seg[2 * i + 1]);
const out = [];
for (let k = 0; k < q; k++) {
  const t = data[p++], a = data[p++], b = data[p++];
  if (t === 1) {
    let i = size + pos[a];
    for (seg[i] = b, i >>= 1; i; i >>= 1) seg[i] = Math.max(seg[2 * i], seg[2 * i + 1]);
    continue;
  }
  let best = -1;
  forPath(a, b, (l, r) => {
    for (l += size, r += size + 1; l < r; l >>= 1, r >>= 1) {
      if (l & 1) best = Math.max(best, seg[l++]);
      if (r & 1) best = Math.max(best, seg[--r]);
    }
  });
  out.push(best);
}
console.log(out.join('\n'));
