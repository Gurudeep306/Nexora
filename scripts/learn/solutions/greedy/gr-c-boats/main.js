const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], L = v[1];
const w = Float64Array.from(v.slice(2, 2 + n)).sort();
let i = 0, j = n - 1, boats = 0;
while (i <= j) {
  if (w[i] + w[j] <= L) i++;    // the lightest rides along
  j--;                          // the heaviest always leaves now
  boats++;
}
console.log(String(boats));
