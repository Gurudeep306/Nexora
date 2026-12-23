const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], m = data[p++];
const MAXN = n + 2;
const L = new Int32Array(MAXN), R = new Int32Array(MAXN), sz = new Int32Array(MAXN), rev = new Uint8Array(MAXN);
const val = new Float64Array(MAXN), sum = new Float64Array(MAXN), pri = new Float64Array(MAXN);   // sums < 2^53
let nodes = 0;                                   // node 0 = empty
const newNode = (x) => { ++nodes; val[nodes] = sum[nodes] = x; sz[nodes] = 1; pri[nodes] = Math.random(); return nodes; };
const pull = (t) => { sz[t] = 1 + sz[L[t]] + sz[R[t]]; sum[t] = val[t] + sum[L[t]] + sum[R[t]]; };
const push = (t) => {                            // hand the reverse flag to the children
  if (t && rev[t]) { const x = L[t]; L[t] = R[t]; R[t] = x; rev[L[t]] ^= 1; rev[R[t]] ^= 1; rev[t] = 0; }
};
function split(t, k) {                           // [the first k elements, the rest]
  if (!t) return [0, 0];
  push(t);
  if (sz[L[t]] < k) { const [a, b] = split(R[t], k - sz[L[t]] - 1); R[t] = a; pull(t); return [t, b]; }
  const [a, b] = split(L[t], k); L[t] = b; pull(t); return [a, t];
}
function merge(a, b) {                           // a's elements come first
  if (!a || !b) return a | b;
  if (pri[a] > pri[b]) { push(a); R[a] = merge(R[a], b); pull(a); return a; }
  push(b); L[b] = merge(a, L[b]); pull(b); return b;
}
function collect(t) {                            // in-order, without recursion
  const out = [], st = [];
  while (t || st.length) {
    while (t) { push(t); st.push(t); t = L[t]; }
    t = st.pop();
    out.push(val[t]);
    t = R[t];
  }
  return out;
}
let root = 0;
for (let i = 0; i < n; i++) root = merge(root, newNode(data[p++]));
const out = [];
for (let i = 0; i < m; i++) {
  const t = data[p++], l = data[p++], r = data[p++];
  const [a, rest] = split(root, l - 1);
  const [b, c] = split(rest, r - l + 1);         // b = the piece l..r
  if (t === 1) rev[b] ^= 1;                      // reversing keeps the sum
  else out.push(sum[b]);
  root = merge(merge(a, b), c);
}
if (out.length) console.log(out.join('\n'));
