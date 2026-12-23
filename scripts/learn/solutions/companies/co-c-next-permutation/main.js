const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
let i = n - 2;
while (i >= 0 && a[i] >= a[i + 1]) i--; // the decreasing tail starts at i+1
if (i >= 0) {
  let j = n - 1;
  while (a[j] <= a[i]) j--; // the smallest larger value in the tail
  [a[i], a[j]] = [a[j], a[i]];
}
for (let l = i + 1, r = n - 1; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]]; // reverse the tail
console.log(a.join(' '));
