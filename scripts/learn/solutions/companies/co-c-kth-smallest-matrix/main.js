const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const g = (i, j) => data[2 + i * n + j];
function count(v) { // how many values are <= v (staircase walk)
  let cnt = 0, i = n - 1, j = 0;
  while (i >= 0 && j < n) {
    if (g(i, j) <= v) { cnt += i + 1; j++; } // the whole column up to row i counts
    else i--;
  }
  return cnt;
}
let lo = g(0, 0), hi = g(n - 1, n - 1);
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2); // floor, also for negative values
  if (count(mid) >= k) hi = mid; else lo = mid + 1;
}
console.log(String(lo));
