const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], a = v.slice(1, 1 + n);
// totals stay below 2^53, so doubles are exact
const diff = Float64Array.from(a);                  // rows of length 1
for (let len = 2; len <= n; len++)
  for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    // diff[i]: row i..j-1, diff[i + 1]: row i+1..j
    diff[i] = Math.max(a[i] - diff[i + 1], a[j] - diff[i]);   // take left / take right
  }
let S = 0;
for (const x of a) S += x;
console.log(String((S + diff[0]) / 2));
