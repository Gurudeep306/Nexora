const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

let x = BigInt(data[p++]);
const q = Number(data[p++]);
const out = [];
for (let k = 0; k < q; k++) {
  const op = data[p++], i = BigInt(data[p++]);
  const m = 1n << i;                 // only bit i
  if (op === 'test') { out.push(String((x >> i) & 1n)); continue; }
  if (op === 'set') x |= m;
  else if (op === 'clear') x &= ~m;
  else x ^= m;
  out.push(String(x));
}
console.log(out.join('\n'));
