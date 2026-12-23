const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  const x = BigInt(data[p++]), k = BigInt(data[p++]);   // 32-bit << would overflow
  out.push(`${x << k} ${x >> k}`);
}
console.log(out.join('\n'));
