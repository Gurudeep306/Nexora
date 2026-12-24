const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const comb = (x, y) => { while (y) [x, y] = [y, x % y]; return x; };
const n = num(), q = num();
const st = [[]];                                  // st[k][i] covers a[i .. i + 2^k - 1]
for (let i = 0; i < n; i++) st[0].push(num());
for (let k = 1; (1 << k) <= n; k++) {
    const prev = st[k - 1], h = 1 << (k - 1), row = [];
    for (let i = 0; i + (1 << k) <= n; i++) row.push(comb(prev[i], prev[i + h]));
    st.push(row);
}
const out = [];
for (let t = 0; t < q; t++) {
    const l = num() - 1, r = num() - 1;
    const k = 31 - Math.clz32(r - l + 1);
    const x = st[k][l], y = st[k][r - (1 << k) + 1];   // two blocks that cover l..r
    out.push(comb(x, y));
}
console.log(out.join('\n'));
