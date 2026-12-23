const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  const n = BigInt(data[p++]);
  out.push(String(n & -n));    // BigInt uses two's complement for & too
}
console.log(out.join('\n'));
