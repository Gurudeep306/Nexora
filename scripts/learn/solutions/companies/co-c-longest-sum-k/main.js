const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const first = new Map([[0, -1]]); // the empty prefix
let p = 0, best = 0;
for (let j = 0; j < n; j++) {
  p += data[2 + j];
  const i = first.get(p - k);
  if (i !== undefined && j - i > best) best = j - i;
  if (!first.has(p)) first.set(p, j); // keeps the earliest index only
}
console.log(String(best));
