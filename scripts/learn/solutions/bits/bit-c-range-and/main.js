const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  let l = BigInt(data[p++]), r = BigInt(data[p++]);
  let s = 0n;
  while (l !== r) { l >>= 1n; r >>= 1n; s++; }   // keep only the shared prefix
  out.push(String(l << s));
}
console.log(out.join('\n'));
