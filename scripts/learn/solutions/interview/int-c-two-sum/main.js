const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], T = data[1];
const first = new Map(); // value -> smallest index seen
let out = '-1';
for (let j = 0; j < n; j++) {
  const x = data[2 + j];
  if (first.has(T - x)) {
    out = `${first.get(T - x)} ${j}`;
    break;
  }
  if (!first.has(x)) first.set(x, j);
}
console.log(out);
