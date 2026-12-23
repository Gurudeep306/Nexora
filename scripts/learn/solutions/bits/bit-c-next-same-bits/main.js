const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  const x = BigInt(data[p++]);
  const c = x & -x;               // lowest 1 bit
  const r = x + c;                // carry through the lowest block of ones
  out.push(String((((r ^ x) >> 2n) / c) | r));
}
console.log(out.join('\n'));
