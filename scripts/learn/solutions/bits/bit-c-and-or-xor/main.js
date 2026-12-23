const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  const a = BigInt(data[p++]), b = BigInt(data[p++]);   // & | ^ on Numbers are 32-bit only
  out.push(`${a & b} ${a | b} ${a ^ b}`);
}
console.log(out.join('\n'));
