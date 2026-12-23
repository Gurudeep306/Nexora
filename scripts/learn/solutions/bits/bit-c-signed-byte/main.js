const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  let v = parseInt(data[p++], 2);
  if (v >= 128) v -= 256;   // the top bit is worth -128, not +128
  out.push(v);
}
console.log(out.join('\n'));
