const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const t = new Array(4 * n).fill(0);               // t[v] = minimum of node v's range
const a = [0];
for (let i = 1; i <= n; i++) a.push(num());
function build(v, l, r) {
    if (l === r) { t[v] = a[l]; return; }
    const m = (l + r) >> 1;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    t[v] = Math.min(t[2 * v], t[2 * v + 1]);
}
function update(v, l, r, i, x) {
    if (l === r) { t[v] = x; return; }
    const m = (l + r) >> 1;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = Math.min(t[2 * v], t[2 * v + 1]);
}
function query(v, l, r, ql, qr) {
    if (qr < l || r < ql) return Infinity;        // outside
    if (ql <= l && r <= qr) return t[v];          // fully inside
    const m = (l + r) >> 1;
    return Math.min(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));
}
build(1, 1, n);
const out = [];
for (let k = 0; k < q; k++) {
    const type = num(), u = num(), v = num();
    if (type === 1) update(1, 1, n, u, v);
    else out.push(query(1, 1, n, u, v));
}
console.log(out.join('\n'));
