const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  let v = 0n;
  for (const c of data[p++]) v = (v << 1n) | (c === '1' ? 1n : 0n);
  out.push(String(v));
}
console.log(out.join('\n'));
