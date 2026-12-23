const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const a = data.slice(2, 2 + n);
let lo = 0, hi = n; // first i with a[i] - (i+1) >= k
while (lo < hi) {
  const mid = (lo + hi) >> 1;
  if (a[mid] - (mid + 1) < k) lo = mid + 1; else hi = mid;
}
console.log(String(lo + k)); // lo list values sit below the answer
