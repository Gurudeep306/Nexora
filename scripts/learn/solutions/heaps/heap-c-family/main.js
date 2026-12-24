const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

// Indices reach 10^18, beyond 2^53: use BigInt
const n = BigInt(next());
const q = num();
const out = [];
for (let i = 0; i < q; i++) {
    const k = BigInt(next());
    const p = k > 0n ? (k - 1n) / 2n : -1n;
    const l = 2n * k + 1n < n ? 2n * k + 1n : -1n;
    const r = 2n * k + 2n < n ? 2n * k + 2n : -1n;
    const level = (k + 1n).toString(2).length;                // bit length of k + 1
    out.push(`${p} ${l} ${r} ${level}`);
}
console.log(out.join('\n'));
