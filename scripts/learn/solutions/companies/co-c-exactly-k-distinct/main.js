const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const a = data.slice(2, 2 + n);
function atMost(m) { // subarrays with at most m different values
  const cnt = new Int32Array(n + 1);
  let left = 0, distinct = 0, tot = 0;
  for (let right = 0; right < n; right++) {
    if (cnt[a[right]]++ === 0) distinct++;
    while (distinct > m) if (--cnt[a[left++]] === 0) distinct--;
    tot += right - left + 1; // every start in [left, right]
  }
  return tot;
}
console.log(String(atMost(k) - atMost(k - 1))); // exactly k
