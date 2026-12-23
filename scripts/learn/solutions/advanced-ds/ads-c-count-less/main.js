const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
const a = data.slice(p, p + n); p += n;
const vals = [...new Set(a)].sort((x, y) => x - y);
const m = vals.length;
const lowerBound = (x) => {
  let lo = 0, hi = m;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (vals[mid] < x) lo = mid + 1; else hi = mid; }
  return lo;
};
const MAXNODES = n * 18 + 5;
const lc = new Int32Array(MAXNODES), rc = new Int32Array(MAXNODES), cnt = new Int32Array(MAXNODES);
let nodes = 1;                                     // node 0 is the empty tree
function insert(prev, lo, hi, x) {                 // a copy of prev with x added
  const cur = nodes++;
  lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + 1;
  if (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (x <= mid) lc[cur] = insert(lc[prev], lo, mid, x);
    else rc[cur] = insert(rc[prev], mid + 1, hi, x);
  }
  return cur;
}
const root = [0];
for (let i = 0; i < n; i++) root.push(insert(root[i], 0, m - 1, lowerBound(a[i])));
const out = [];
let last = 0;
for (let i = 0; i < q; i++) {
  const l = data[p++] ^ last, r = data[p++] ^ last, x = lowerBound(data[p++] ^ last);   // count positions < x
  let A = root[l - 1], B = root[r], lo = 0, hi = m - 1, res = 0;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (x <= mid) { A = lc[A]; B = lc[B]; hi = mid; }
    else { res += cnt[lc[B]] - cnt[lc[A]]; A = rc[A]; B = rc[B]; lo = mid + 1; }   // left half is below x
  }
  if (lo < x) res += cnt[B] - cnt[A];
  last = res;
  out.push(res);
}
console.log(out.join('\n'));
