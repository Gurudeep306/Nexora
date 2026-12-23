const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  const x = Number(data[p++]);
  out.push((x >>> 0).toString(2).padStart(32, '0'));   // >>> 0 reads the bits as unsigned
}
console.log(out.join('\n'));
