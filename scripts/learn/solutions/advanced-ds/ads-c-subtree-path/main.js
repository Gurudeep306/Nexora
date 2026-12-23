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
const b1 = new Float64Array(n + 2), b2 = new Float64Array(n + 2);   // two Fenwick trees (values stay < 2^53)
const upd = (b, i, d) => { for (i++; i <= n + 1; i += i & -i) b[i] += d; };
const qry = (b, i) => { let s = 0; for (i++; i > 0; i -= i & -i) s += b[i]; return s; };
const rangeAdd = (l, r, x) => { upd(b1, l, x); upd(b1, r + 1, -x); upd(b2, l, x * l); upd(b2, r + 1, -x * (r + 1)); };
const prefix = (i) => qry(b1, i) * (i + 1) - qry(b2, i);           // sum of positions 0..i
for (let v = 1; v <= n; v++) rangeAdd(pos[v], pos[v], val[v]);
const out = [];
for (let k = 0; k < q; k++) {
  const t = data[p++], a = data[p++], b = data[p++];
  if (t === 1) { rangeAdd(pos[a], pos[a] + sz[a] - 1, b); continue; }   // the subtree is one range
  let s = 0;
  forPath(a, b, (l, r) => { s += prefix(r) - (l ? prefix(l - 1) : 0); });
  out.push(s);
}
console.log(out.join('\n'));
