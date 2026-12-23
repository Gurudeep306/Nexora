const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
let k = v[1];
const a = v.slice(2, 2 + n).sort((x, y) => x - y);
for (let i = 0; i < n && k > 0 && a[i] < 0; i++) { a[i] = -a[i]; k--; }   // most negative first
let sum = 0, mn = Infinity;
for (const x of a) { sum += x; if (x < mn) mn = x; }   // |sum| ≤ 2e14: exact in a double
if (k % 2 === 1) sum -= 2 * mn;                        // one flip must stay
console.log(String(sum));
