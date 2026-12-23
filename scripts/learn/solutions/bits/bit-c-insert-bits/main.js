const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let k = 0; k < t; k++) {
  const n = BigInt(data[p++]), m = BigInt(data[p++]);
  const i = BigInt(data[p++]), j = BigInt(data[p++]);
  const mask = ((1n << (j - i + 1n)) - 1n) << i;   // ones on bits i..j
  out.push(String((n & ~mask) | (m << i)));
}
console.log(out.join('\n'));
