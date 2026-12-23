const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]);
const out = [];
for (let i = 0; i < (1 << n); i++) {
  out.push((i ^ (i >> 1)).toString(2).padStart(n, '0'));   // neighbours differ in one bit
}
console.log(out.join('\n'));
