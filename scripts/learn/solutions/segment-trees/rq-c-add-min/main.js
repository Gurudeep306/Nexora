const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const mn = new Array(4 * n).fill(0), lz = new Array(4 * n).fill(0);   // values stay below 2^53
const a = [0];
for (let i = 1; i <= n; i++) a.push(num());
const apply = (v, x) => { mn[v] += x; lz[v] += x; };
const push = (v) => { if (lz[v]) { apply(2 * v, lz[v]); apply(2 * v + 1, lz[v]); lz[v] = 0; } };
function build(v, l, r) {
    if (l === r) { mn[v] = a[l]; return; }
    const m = (l + r) >> 1;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    mn[v] = Math.min(mn[2 * v], mn[2 * v + 1]);
}
function update(v, l, r, ql, qr, x) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, x); return; }   // the whole node shifts by x
    push(v);
    const m = (l + r) >> 1;
    update(2 * v, l, m, ql, qr, x); update(2 * v + 1, m + 1, r, ql, qr, x);
    mn[v] = Math.min(mn[2 * v], mn[2 * v + 1]);
}
function query(v, l, r, ql, qr) {
    if (qr < l || r < ql) return Infinity;
    if (ql <= l && r <= qr) return mn[v];
    push(v);
    const m = (l + r) >> 1;
    return Math.min(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));
}
build(1, 1, n);
const out = [];
for (let k = 0; k < q; k++) {
    const type = num(), l = num(), r = num();
    if (type === 1) update(1, 1, n, l, r, num());
    else out.push(query(1, 1, n, l, r));
}
console.log(out.join('\n'));
