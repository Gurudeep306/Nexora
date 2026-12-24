const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const fw = new Array(n + 1).fill(0), a = [0];     // Fenwick tree of b[i] = (-1)^(i+1) * a[i]
const add = (i, d) => { for (; i <= n; i += i & -i) fw[i] += d; };
const prefix = (i) => { let s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; };
const sgn = (i) => (i % 2 ? 1 : -1);
for (let i = 1; i <= n; i++) { a.push(num()); add(i, sgn(i) * a[i]); }
const out = [];
for (let k = 0; k < q; k++) {
    const type = num(), u = num(), v = num();
    if (type === 1) { add(u, sgn(u) * (v - a[u])); a[u] = v; }
    else out.push(sgn(u) * (prefix(v) - prefix(u - 1)));   // flip when l is even
}
console.log(out.join('\n'));
