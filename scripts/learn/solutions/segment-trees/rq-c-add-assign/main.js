const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
// Sums reach about 4e16, past 2^53, so every value is a BigInt.
const sm = new Array(4 * n).fill(0n), sv = new Array(4 * n).fill(0n), ad = new Array(4 * n).fill(0n);
const has = new Uint8Array(4 * n);
const a = [0n];
for (let i = 1; i <= n; i++) a.push(BigInt(next()));
const setAll = (v, len, x) => { sm[v] = x * BigInt(len); has[v] = 1; sv[v] = x; ad[v] = 0n; };
const addAll = (v, len, x) => {
    sm[v] += x * BigInt(len);
    if (has[v]) sv[v] += x; else ad[v] += x;      // fold an add into a pending set
};
const push = (v, l, m, r) => {
    if (has[v]) { setAll(2 * v, m - l + 1, sv[v]); setAll(2 * v + 1, r - m, sv[v]); has[v] = 0; }
    if (ad[v]) { addAll(2 * v, m - l + 1, ad[v]); addAll(2 * v + 1, r - m, ad[v]); ad[v] = 0n; }
};
function build(v, l, r) {
    if (l === r) { sm[v] = a[l]; return; }
    const m = (l + r) >> 1;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
function update(v, l, r, ql, qr, kind, x) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { (kind === 1 ? addAll : setAll)(v, r - l + 1, x); return; }
    const m = (l + r) >> 1;
    push(v, l, m, r);
    update(2 * v, l, m, ql, qr, kind, x); update(2 * v + 1, m + 1, r, ql, qr, kind, x);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
function query(v, l, r, ql, qr) {
    if (qr < l || r < ql) return 0n;
    if (ql <= l && r <= qr) return sm[v];
    const m = (l + r) >> 1;
    push(v, l, m, r);
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}
build(1, 1, n);
const out = [];
for (let k = 0; k < q; k++) {
    const type = num(), l = num(), r = num();
    if (type === 3) out.push(query(1, 1, n, l, r));
    else update(1, 1, n, l, r, type, BigInt(next()));
}
console.log(out.join('\n'));
