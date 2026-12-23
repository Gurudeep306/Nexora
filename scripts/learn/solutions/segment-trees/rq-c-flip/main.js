const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num(), s = next();
const ones = new Int32Array(4 * n), fl = new Uint8Array(4 * n);   // switches on; pending flip
const apply = (v, len) => { ones[v] = len - ones[v]; fl[v] ^= 1; };
const push = (v, l, m, r) => { if (fl[v]) { apply(2 * v, m - l + 1); apply(2 * v + 1, r - m); fl[v] = 0; } };
function build(v, l, r) {
    if (l === r) { ones[v] = s.charCodeAt(l - 1) - 48; return; }
    const m = (l + r) >> 1;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    ones[v] = ones[2 * v] + ones[2 * v + 1];
}
function flip(v, l, r, ql, qr) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, r - l + 1); return; }
    const m = (l + r) >> 1;
    push(v, l, m, r);
    flip(2 * v, l, m, ql, qr); flip(2 * v + 1, m + 1, r, ql, qr);
    ones[v] = ones[2 * v] + ones[2 * v + 1];
}
function count(v, l, r, ql, qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return ones[v];
    const m = (l + r) >> 1;
    push(v, l, m, r);
    return count(2 * v, l, m, ql, qr) + count(2 * v + 1, m + 1, r, ql, qr);
}
build(1, 1, n);
const out = [];
for (let k = 0; k < q; k++) {
    const type = num(), l = num(), r = num();
    if (type === 1) flip(1, 1, n, l, r);
    else out.push(count(1, 1, n, l, r));
}
console.log(out.join('\n'));
