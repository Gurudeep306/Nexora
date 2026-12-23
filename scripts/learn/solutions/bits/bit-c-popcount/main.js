const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  let n = BigInt(data[p++]), c = 0;
  while (n) { n &= n - 1n; c++; }    // each step clears the lowest 1 bit
  out.push(c);
}
console.log(out.join('\n'));
