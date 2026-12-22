const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
const MAXNODES = n * 36 + 5;
const lc = new Int32Array(MAXNODES), rc = new Int32Array(MAXNODES), cnt = new Int32Array(MAXNODES);
let nodes = 1;                                     // node 0 is the empty tree
function add(prev, lo, hi, i, d) {                 // a copy of prev with d added at i
  const cur = nodes++;
  lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + d;
  if (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (i <= mid) lc[cur] = add(lc[prev], lo, mid, i, d);
    else rc[cur] = add(rc[prev], mid + 1, hi, i, d);
  }
  return cur;
}
function fromPos(node, lo, hi, l) {                // marks at positions >= l
  if (hi < l) return 0;
  if (lo >= l) return cnt[node];
  const mid = (lo + hi) >> 1;
  return fromPos(lc[node], lo, mid, l) + fromPos(rc[node], mid + 1, hi, l);
}
// version r marks, for each value in a[0..r-1], only its last position
const root = [0], lastPos = new Map();
for (let i = 0; i < n; i++) {
  const x = data[p++];
  let r = root[i];
  if (lastPos.has(x)) r = add(r, 0, n - 1, lastPos.get(x), -1);
  root.push(add(r, 0, n - 1, i, 1));
  lastPos.set(x, i);
}
const out = [];
let last = 0;
for (let i = 0; i < q; i++) {
  const l = data[p++] ^ last, r = data[p++] ^ last;
  last = fromPos(root[r], 0, n - 1, l - 1);
  out.push(last);
}
console.log(out.join('\n'));
