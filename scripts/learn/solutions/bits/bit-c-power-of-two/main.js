const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  const n = BigInt(data[p++]);
  out.push(n > 0n && (n & (n - 1n)) === 0n ? 'YES' : 'NO');
}
console.log(out.join('\n'));
