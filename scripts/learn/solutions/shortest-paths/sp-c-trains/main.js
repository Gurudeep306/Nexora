const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const a = data[2 + 4 * i], b = data[3 + 4 * i], c = data[4 + 4 * i], k = data[5 + 4 * i];
  adj[a].push(b, c, k);
  adj[b].push(a, c, k);
}
// A binary min-heap of (key, node) pairs; keys are distances.
const hk = [], hv = [];
function hpush(k, v) {
  let i = hk.length;
  hk.push(k); hv.push(v);
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (hk[p] <= k) break;
    hk[i] = hk[p]; hv[i] = hv[p];
    i = p;
  }
  hk[i] = k; hv[i] = v;
}
function hpop() { // returns [key, node]
  const top = [hk[0], hv[0]];
  const lk = hk.pop(), lv = hv.pop();
  const n = hk.length;
  if (n > 0) {
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= n) break;
      if (c + 1 < n && hk[c + 1] < hk[c]) c++;
      if (hk[c] >= lk) break;
      hk[i] = hk[c]; hv[i] = hv[c];
      i = c;
    }
    hk[i] = lk; hv[i] = lv;
  }
  return top;
}
const t = new Array(n + 1).fill(Infinity);
t[1] = 0;
hpush(0, 1);
while (hk.length) {
  const [T, u] = hpop();
  if (T > t[u]) continue;
  const a = adj[u];
  for (let e = 0; e < a.length; e += 3) {
    const v = a[e], c = a[e + 1], k = a[e + 2];
    const leave = Math.ceil(T / k) * k; // the next train at or after T (exact: values stay below 2^53)
    if (leave + c < t[v]) { t[v] = leave + c; hpush(t[v], v); }
  }
}
console.log(t[n] === Infinity ? -1 : t[n]);
