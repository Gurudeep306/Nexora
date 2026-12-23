const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const a = data.slice(2, 2 + n);
let left = 0, zeros = 0, best = 0;
for (let right = 0; right < n; right++) {
  if (a[right] === 0) zeros++;
  while (zeros > k) if (a[left++] === 0) zeros--; // too many repairs: shrink
  best = Math.max(best, right - left + 1);
}
console.log(String(best));
