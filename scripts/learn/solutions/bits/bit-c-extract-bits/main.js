const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let k = 0; k < t; k++) {
  const n = BigInt(data[p++]), i = BigInt(data[p++]), j = BigInt(data[p++]);
  out.push(String((n >> i) & ((1n << (j - i + 1n)) - 1n)));
}
console.log(out.join('\n'));
