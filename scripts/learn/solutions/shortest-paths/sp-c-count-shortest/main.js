const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) adj[data[2 + 3 * i]].push(data[3 + 3 * i], data[4 + 3 * i]);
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
const MOD = 1000000007;
const d = new Array(n + 1).fill(Infinity), cnt = new Array(n + 1).fill(0);
const mn = new Array(n + 1).fill(0), mx = new Array(n + 1).fill(0);
const done = new Uint8Array(n + 1);
d[1] = 0;
cnt[1] = 1;
hpush(0, 1);
while (hk.length) {
  const [du, u] = hpop();
  if (done[u]) continue;
  done[u] = 1; // u's four values are final now
  const a = adj[u];
  for (let k = 0; k < a.length; k += 2) {
    const v = a[k], nd = du + a[k + 1];
    if (nd < d[v]) {
      d[v] = nd; cnt[v] = cnt[u]; mn[v] = mn[u] + 1; mx[v] = mx[u] + 1;
      hpush(nd, v);
    } else if (nd === d[v]) { // a tie: merge
      cnt[v] = (cnt[v] + cnt[u]) % MOD;
      mn[v] = Math.min(mn[v], mn[u] + 1);
      mx[v] = Math.max(mx[v], mx[u] + 1);
    }
  }
}
console.log(`${d[n]} ${cnt[n]} ${mn[n]} ${mx[n]}`);
