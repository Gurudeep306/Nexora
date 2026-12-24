const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const merge = (L, R) => [L[0] + R[0], Math.max(L[1], L[0] + R[1]), Math.max(R[2], R[0] + L[2]),
    Math.max(L[3], R[3], L[2] + R[1])];           // [sum, pre, suf, best]; values stay below 2^53
const t = new Array(4 * n);
const a = [0];
for (let i = 1; i <= n; i++) a.push(num());
function build(v, l, r) {
    if (l === r) { t[v] = [a[l], a[l], a[l], a[l]]; return; }
    const m = (l + r) >> 1;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    t[v] = merge(t[2 * v], t[2 * v + 1]);
}
function update(v, l, r, i, x) {
    if (l === r) { t[v] = [x, x, x, x]; return; }
    const m = (l + r) >> 1;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = merge(t[2 * v], t[2 * v + 1]);
}
function query(v, l, r, ql, qr) {                 // ql..qr overlaps l..r
    if (ql <= l && r <= qr) return t[v];
    const m = (l + r) >> 1;
    if (qr <= m) return query(2 * v, l, m, ql, qr);
    if (ql > m) return query(2 * v + 1, m + 1, r, ql, qr);
    return merge(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));   // left before right
}
build(1, 1, n);
const out = [];
for (let k = 0; k < q; k++) {
    const type = num(), u = num(), v = num();
    if (type === 1) update(1, 1, n, u, v);
    else out.push(query(1, 1, n, u, v)[3]);
}
console.log(out.join('\n'));
