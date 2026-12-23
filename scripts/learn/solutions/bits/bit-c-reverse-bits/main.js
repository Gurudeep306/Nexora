const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  let x = Number(data[p++]) >>> 0, ans = 0;
  for (let b = 0; b < 32; b++) {
    ans = ((ans << 1) | (x & 1)) >>> 0;   // stay unsigned
    x >>>= 1;
  }
  out.push(ans);
}
console.log(out.join('\n'));
