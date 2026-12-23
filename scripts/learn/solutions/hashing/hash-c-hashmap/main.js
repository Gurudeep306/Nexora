const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const q = Number(data[0]);
const mp = new Map();
const out = [];
let p = 1;
for (let i = 0; i < q; i++) {
  const op = data[p], k = Number(data[p + 1]);
  p += 2;
  if (op === 'put') { mp.set(k, Number(data[p])); p++; }
  else if (op === 'get') out.push(mp.has(k) ? mp.get(k) : -1);
  else mp.delete(k);
}
console.log(out.join('\n'));
