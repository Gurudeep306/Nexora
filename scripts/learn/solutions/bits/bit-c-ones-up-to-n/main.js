const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  const n = BigInt(data[p++]);
  const m = n + 1n;
  let total = 0n;
  for (let half = 1n; half <= n; half <<= 1n) {
    const cycle = half << 1n;
    total += (m / cycle) * half;                 // full blocks
    const rest = m % cycle - half;
    if (rest > 0n) total += rest;                // the partial block
  }
  out.push(String(total));
}
console.log(out.join('\n'));
