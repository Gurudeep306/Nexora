const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
let i = n - 2;
while (i >= 0 && a[i] >= a[i + 1]) i--;         // skip the decreasing tail
if (i >= 0) {
  let j = n - 1;
  while (a[j] <= a[i]) j--;                     // smallest bigger value in the tail
  [a[i], a[j]] = [a[j], a[i]];
}
for (let l = i + 1, r = n - 1; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]];
console.log(a.join(' '));
