const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const q = Number(next());
const out = [];
for (let i = 0; i < q; i++) {
  const n = BigInt(next());             // the answer reaches 5e17 > 2^53
  out.push((n * (n + 1n) / 2n).toString());
}
console.log(out.join('\n'));
