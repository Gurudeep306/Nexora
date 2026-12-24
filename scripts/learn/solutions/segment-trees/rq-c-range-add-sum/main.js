const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const B1 = new Array(n + 2).fill(0n), B2 = new Array(n + 2).fill(0n);   // sums pass 2^53: BigInt
const upd = (b, i, v) => { for (; i <= n + 1; i += i & -i) b[i] += v; };
const pre = (b, i) => { let s = 0n; for (; i > 0; i -= i & -i) s += b[i]; return s; };
const rangeAdd = (l, r, x) => {
    upd(B1, l, x); upd(B1, r + 1, -x);
    upd(B2, l, x * BigInt(l)); upd(B2, r + 1, -x * BigInt(r + 1));
};
const S = (i) => BigInt(i + 1) * pre(B1, i) - pre(B2, i);   // a[1] + ... + a[i]
for (let i = 1; i <= n; i++) rangeAdd(i, i, BigInt(next()));
const out = [];
for (let k = 0; k < q; k++) {
    const t = num(), l = num(), r = num();
    if (t === 1) rangeAdd(l, r, BigInt(next()));
    else out.push(S(r) - S(l - 1));
}
console.log(out.join('\n'));
