const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const a = data.slice(2, 2 + n);
let prod = 1, left = 0, ans = 0;
for (let right = 0; right < n; right++) {
  prod *= a[right]; // stays below k * 1000: exact
  while (left <= right && prod >= k) prod /= a[left++]; // shrink until the product is small
  ans += right - left + 1; // every start in [left, right] works
}
console.log(String(ans));
