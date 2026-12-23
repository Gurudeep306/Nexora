const w = require('fs').readFileSync(0, 'utf8').trim();
const BIT = { a: 1, e: 2, i: 4, o: 8, u: 16 };
const first = new Array(32).fill(null);
first[0] = -1;
let mask = 0, best = 0;
for (let j = 0; j < w.length; j++) {
  mask ^= BIT[w[j]] || 0;
  if (first[mask] === null) first[mask] = j;
  else if (j - first[mask] > best) best = j - first[mask];
}
console.log(String(best));
