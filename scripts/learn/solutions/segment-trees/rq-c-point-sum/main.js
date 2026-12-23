const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const fw = new Array(n + 1).fill(0);              // sums stay below 4e14 < 2^53
const add = (i, d) => { for (; i <= n; i += i & -i) fw[i] += d; };
const prefix = (i) => { let s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; };
for (let i = 1; i <= n; i++) add(i, num());
const out = [];
for (let k = 0; k < q; k++) {
    const t = num(), u = num(), v = num();
    if (t === 1) add(u, v);
    else out.push(prefix(v) - prefix(u - 1));
}
console.log(out.join('\n'));
