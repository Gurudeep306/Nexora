const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  const n = BigInt(data[p++]);
  if (n === 0n) { out.push('1'); continue; }
  const k = BigInt(n.toString(2).length);   // bit length
  out.push(String(n ^ ((1n << k) - 1n)));
}
console.log(out.join('\n'));
