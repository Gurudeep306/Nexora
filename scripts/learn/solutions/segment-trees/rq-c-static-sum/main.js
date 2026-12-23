const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const P = new Array(n + 1).fill(0);              // P[i] = a[1] + ... + a[i]; sums stay below 2^53
for (let i = 1; i <= n; i++) P[i] = P[i - 1] + num();
const out = [];
for (let k = 0; k < q; k++) {
    const l = num(), r = num();
    out.push(P[r] - P[l - 1]);
}
console.log(out.join('\n'));
