const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const t = new Array(4 * n).fill(0);               // maximum of each node's range
const a = [0];
for (let i = 1; i <= n; i++) a.push(num());
function build(v, lo, hi) {
    if (lo === hi) { t[v] = a[lo]; return; }
    const m = (lo + hi) >> 1;
    build(2 * v, lo, m); build(2 * v + 1, m + 1, hi);
    t[v] = Math.max(t[2 * v], t[2 * v + 1]);
}
function update(v, lo, hi, i, x) {
    if (lo === hi) { t[v] = x; return; }
    const m = (lo + hi) >> 1;
    if (i <= m) update(2 * v, lo, m, i, x); else update(2 * v + 1, m + 1, hi, i, x);
    t[v] = Math.max(t[2 * v], t[2 * v + 1]);
}
function find(v, lo, hi, l, x) {                  // smallest i >= l in lo..hi with a[i] >= x
    if (hi < l || t[v] < x) return -1;            // nothing here can qualify
    if (lo === hi) return lo;
    const m = (lo + hi) >> 1;
    const r = find(2 * v, lo, m, l, x);           // left first: positions in order
    return r !== -1 ? r : find(2 * v + 1, m + 1, hi, l, x);
}
build(1, 1, n);
const out = [];
for (let k = 0; k < q; k++) {
    const type = num(), u = num(), v = num();
    if (type === 1) update(1, 1, n, u, v);
    else out.push(find(1, 1, n, u, v));
}
console.log(out.join('\n'));
