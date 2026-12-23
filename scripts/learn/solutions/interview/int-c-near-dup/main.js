const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const last = new Map(); // value -> latest index
let found = false;
for (let j = 0; j < n && !found; j++) {
  const x = data[2 + j];
  if (last.has(x) && j - last.get(x) <= k) found = true;
  last.set(x, j);
}
console.log(found ? 'YES' : 'NO');
