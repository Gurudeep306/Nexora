const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const q = data[p++];
const MAXN = q + 5;
const L = new Int32Array(MAXN), R = new Int32Array(MAXN), key = new Int32Array(MAXN), sz = new Int32Array(MAXN);
const pri = new Float64Array(MAXN);
let nodes = 0;                                     // node 0 = empty
const pull = (t) => { sz[t] = 1 + sz[L[t]] + sz[R[t]]; };
function split(t, k) {                             // [keys < k, keys >= k]
  if (!t) return [0, 0];
  if (key[t] < k) { const [a, b] = split(R[t], k); R[t] = a; pull(t); return [t, b]; }
  const [a, b] = split(L[t], k); L[t] = b; pull(t); return [a, t];
}
function merge(a, b) {                             // every key of a < every key of b
  if (!a || !b) return a | b;
  if (pri[a] > pri[b]) { R[a] = merge(R[a], b); pull(a); return a; }
  L[b] = merge(a, L[b]); pull(b); return b;
}
let root = 0;
const out = [];
for (let i = 0; i < q; i++) {
  const t = data[p++];
  let x = data[p++];
  if (t === 1) {
    let node = root;
    while (node && key[node] !== x) node = x < key[node] ? L[node] : R[node];
    if (node) continue;                            // already in the set
    nodes++; key[nodes] = x; pri[nodes] = Math.random(); sz[nodes] = 1;
    const [a, b] = split(root, x);
    root = merge(merge(a, nodes), b);
  } else if (t === 2) {
    const [a, b] = split(root, x);
    root = merge(a, split(b, x + 1)[1]);           // drop x, if it was there
  } else if (t === 3) {
    if (x > sz[root]) { out.push(-1); continue; }
    let node = root;
    for (;;) {
      if (x <= sz[L[node]]) node = L[node];
      else if (x === sz[L[node]] + 1) break;
      else { x -= sz[L[node]] + 1; node = R[node]; }
    }
    out.push(key[node]);
  } else {
    let node = root, c = 0;
    while (node) {
      if (key[node] < x) { c += sz[L[node]] + 1; node = R[node]; }
      else node = L[node];
    }
    out.push(c);
  }
}
if (out.length) console.log(out.join('\n'));
