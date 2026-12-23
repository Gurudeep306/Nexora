const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  const x = Number(data[p++]) >>> 0;
  const k = Number(BigInt(data[p++]) % 32n);
  out.push(k === 0 ? x : ((x << k) | (x >>> (32 - k))) >>> 0);
}
console.log(out.join('\n'));
