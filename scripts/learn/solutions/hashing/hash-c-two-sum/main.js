const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], t = data[1];
const pos = new Map();
let out = '-1';
for (let j = 0; j < n; j++) {
  const x = data[2 + j];
  if (pos.has(t - x)) { out = `${pos.get(t - x)} ${j}`; break; }
  if (!pos.has(x)) pos.set(x, j);
}
console.log(out);
