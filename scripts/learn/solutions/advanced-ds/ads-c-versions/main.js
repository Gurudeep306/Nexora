const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
const a = data.slice(p, p + n); p += n;
const MAXNODES = 2 * n + q * 18 + 5;
const lc = new Int32Array(MAXNODES), rc = new Int32Array(MAXNODES), sm = new Float64Array(MAXNODES);   // sums < 2^53
let nodes = 0;
function build(lo, hi) {                           // version 0
  const cur = nodes++;
  if (lo === hi) { sm[cur] = a[lo]; return cur; }
  const mid = (lo + hi) >> 1;
  lc[cur] = build(lo, mid); rc[cur] = build(mid + 1, hi);
  sm[cur] = sm[lc[cur]] + sm[rc[cur]];
  return cur;
}
function update(prev, lo, hi, i, x) {              // copy the path, share the rest
  const cur = nodes++;
  lc[cur] = lc[prev]; rc[cur] = rc[prev];
  if (lo === hi) { sm[cur] = x; return cur; }
  const mid = (lo + hi) >> 1;
  if (i <= mid) lc[cur] = update(lc[prev], lo, mid, i, x);
  else rc[cur] = update(rc[prev], mid + 1, hi, i, x);
  sm[cur] = sm[lc[cur]] + sm[rc[cur]];
  return cur;
}
function query(node, lo, hi, l, r) {
  if (r < lo || hi < l) return 0;
  if (l <= lo && hi <= r) return sm[node];
  const mid = (lo + hi) >> 1;
  return query(lc[node], lo, mid, l, r) + query(rc[node], mid + 1, hi, l, r);
}
const roots = [build(0, n - 1)];
const out = [];
for (let k = 0; k < q; k++) {
  const t = data[p++], v = data[p++], b = data[p++], c = data[p++];
  if (t === 1) roots.push(update(roots[v], 0, n - 1, b - 1, c));
  else out.push(query(roots[v], 0, n - 1, b - 1, c - 1));
}
console.log(out.join('\n'));
