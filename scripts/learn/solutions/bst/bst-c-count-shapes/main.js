const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

const MOD = 1000000007n;
const n = Number(data[pos++]);
const c = new Array(n + 1).fill(0n);
c[0] = 1n;
for (let m = 1; m <= n; m++) {
    let s = 0n;
    for (let r = 1; r <= m; r++) s += c[r - 1] * c[m - r]; // r is the root
    c[m] = s % MOD;
}
console.log(c[n].toString());
