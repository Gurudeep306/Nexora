const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const sm = new Array(4 * n).fill(0), val = new Array(4 * n).fill(0), has = new Uint8Array(4 * n);
const a = [0];
for (let i = 1; i <= n; i++) a.push(num());
const apply = (v, len, x) => { sm[v] = x * len; has[v] = 1; val[v] = x; };
const push = (v, l, m, r) => { if (has[v]) { apply(2 * v, m - l + 1, val[v]); apply(2 * v + 1, r - m, val[v]); has[v] = 0; } };
function build(v, l, r) {
    if (l === r) { sm[v] = a[l]; return; }
    const m = (l + r) >> 1;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
function update(v, l, r, ql, qr, x) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, r - l + 1, x); return; }
    const m = (l + r) >> 1;
    push(v, l, m, r);
    update(2 * v, l, m, ql, qr, x); update(2 * v + 1, m + 1, r, ql, qr, x);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
function query(v, l, r, ql, qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return sm[v];
    const m = (l + r) >> 1;
    push(v, l, m, r);
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}
build(1, 1, n);
const out = [];
for (let k = 0; k < q; k++) {
    const type = num(), l = num(), r = num();
    if (type === 1) update(1, 1, n, l, r, num());
    else out.push(query(1, 1, n, l, r));
}
console.log(out.join('\n'));
