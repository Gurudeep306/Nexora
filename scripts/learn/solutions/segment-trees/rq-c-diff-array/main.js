const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const a = [0];
for (let i = 1; i <= n; i++) a.push(BigInt(next()));
const d = new Array(n + 2).fill(0n);              // totals can pass 2^53, so BigInt
for (let k = 0; k < q; k++) {
    const l = num(), r = num(), x = BigInt(next());
    d[l] += x;                                    // the jump up at l
    d[r + 1] -= x;                                // and back down after r
}
const out = [];
let run = 0n;
for (let i = 1; i <= n; i++) {
    run += d[i];
    out.push(a[i] + run);
}
console.log(out.join(' '));
