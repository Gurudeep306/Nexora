const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  let x = BigInt(data[p++]) ^ BigInt(data[p++]), c = 0;   // 1 where they differ
  while (x) { x &= x - 1n; c++; }
  out.push(c);
}
console.log(out.join('\n'));
