const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const order = Array.from({ length: m }, (_, i) => i);
order.sort((a, b) => data[4 + 3 * a] - data[4 + 3 * b]);
const parent = new Int32Array(n + 1).map((_, i) => i);
function find(x) {
  while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
  return x;
}
const tree = Array.from({ length: n + 1 }, () => []);
let W = 0;
for (const i of order) {
  const u = data[2 + 3 * i], v = data[3 + 3 * i], w = data[4 + 3 * i];
  const a = find(u), b = find(v);
  if (a === b) continue;
  parent[a] = b;
  W += w;
  tree[u].push(v, w);
  tree[v].push(u, w);
}
const N = n + 1;
const mx = new Int32Array(N * N).fill(-1);
const st = new Int32Array(N);
for (let s = 1; s <= n; s++) {
  const base = s * N;
  mx[base + s] = 0;
  let top = 0;
  st[top++] = s;
  while (top > 0) {
    const u = st[--top], adj = tree[u];
    for (let j = 0; j < adj.length; j += 2) {
      const v = adj[j];
      if (mx[base + v] < 0) { mx[base + v] = Math.max(mx[base + u], adj[j + 1]); st[top++] = v; }
    }
  }
}
const q = data[2 + 3 * m];
const out = [];
let p = 3 + 3 * m;
for (let i = 0; i < q; i++, p += 3) {
  const a = data[p], b = data[p + 1], w = data[p + 2];
  const big = mx[a * N + b]; // largest edge on the loop the new road would close
  out.push(w < big ? W - big + w : W);
}
console.log(out.join('\n'));
