const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const U = (i) => data[2 + 3 * i], V = (i) => data[3 + 3 * i], Wt = (i) => data[4 + 3 * i];
const order = Array.from({ length: m }, (_, i) => i).sort((a, b) => Wt(a) - Wt(b));
const parent = new Int32Array(n + 1).map((_, i) => i);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
const tree = Array.from({ length: n + 1 }, () => []);
const inTree = new Uint8Array(m);
let W = 0;
for (const i of order) {
  const a = find(U(i)), b = find(V(i));
  if (a === b) continue;
  parent[a] = b;
  inTree[i] = 1;
  W += Wt(i);
  tree[U(i)].push(V(i), Wt(i));
  tree[V(i)].push(U(i), Wt(i));
}
// m1: largest edge on the tree path; m2: largest edge strictly smaller (-1 if none)
const N = n + 1;
const m1 = new Int32Array(N * N).fill(-1), m2 = new Int32Array(N * N).fill(-1);
const st = new Int32Array(N);
const seen = new Uint8Array(N);
for (let s = 1; s <= n; s++) {
  const base = s * N;
  seen.fill(0);
  seen[s] = 1;
  let top = 0;
  st[top++] = s;
  while (top > 0) {
    const u = st[--top], adj = tree[u];
    for (let j = 0; j < adj.length; j += 2) {
      const v = adj[j], w = adj[j + 1];
      if (seen[v]) continue;
      seen[v] = 1;
      const x = m1[base + u], y = m2[base + u];
      if (w > x) { m1[base + v] = w; m2[base + v] = x; }
      else if (w < x) { m1[base + v] = x; m2[base + v] = Math.max(w, y); }
      else { m1[base + v] = x; m2[base + v] = y; }
      st[top++] = v;
    }
  }
}
let best = -1;
for (let i = 0; i < m; i++) {
  if (inTree[i] || U(i) === V(i)) continue;
  const x = m1[U(i) * N + V(i)], y = m2[U(i) * N + V(i)];
  let c;
  if (Wt(i) > x) c = W - x + Wt(i);
  else if (y >= 0) c = W - y + Wt(i);
  else continue;
  if (best < 0 || c < best) best = c;
}
console.log(best);
