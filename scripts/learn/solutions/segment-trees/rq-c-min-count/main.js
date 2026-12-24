const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const mn = new Array(4 * n).fill(Infinity), ct = new Array(4 * n).fill(0);
const a = [0];
for (let i = 1; i <= n; i++) a.push(num());
function pull(v) {
    const x = mn[2 * v], y = mn[2 * v + 1];
    if (x !== y) { mn[v] = Math.min(x, y); ct[v] = x < y ? ct[2 * v] : ct[2 * v + 1]; }
    else { mn[v] = x; ct[v] = ct[2 * v] + ct[2 * v + 1]; }
}
function build(v, l, r) {
    if (l === r) { mn[v] = a[l]; ct[v] = 1; return; }
    const m = (l + r) >> 1;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    pull(v);
}
function update(v, l, r, i, x) {
    if (l === r) { mn[v] = x; ct[v] = 1; return; }
    const m = (l + r) >> 1;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    pull(v);
}
let qm = Infinity, qc = 0;
function query(v, l, r, ql, qr) {                 // merges the parts into (qm, qc)
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) {
        if (mn[v] < qm) { qm = mn[v]; qc = ct[v]; } else if (mn[v] === qm) qc += ct[v];
        return;
    }
    const m = (l + r) >> 1;
    query(2 * v, l, m, ql, qr); query(2 * v + 1, m + 1, r, ql, qr);
}
build(1, 1, n);
const out = [];
for (let k = 0; k < q; k++) {
    const type = num(), u = num(), v = num();
    if (type === 1) update(1, 1, n, u, v);
    else { qm = Infinity; qc = 0; query(1, 1, n, u, v); out.push(qm + ' ' + qc); }
}
console.log(out.join('\n'));
