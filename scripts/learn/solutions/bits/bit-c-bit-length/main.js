const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  let n = BigInt(data[p++]);
  let len = 0;
  while (n > 0n) { n >>= 1n; len++; }   // one shift per binary digit
  out.push(len);
}
console.log(out.join('\n'));
