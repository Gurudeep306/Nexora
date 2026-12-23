const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const t = Number(next());
const out = [];
for (let i = 0; i < t; i++) {
  const a = BigInt(next()), b = BigInt(next());   // the product can reach 1e18 > 2^53
  out.push((a * b).toString());
}
console.log(out.join('\n'));
