const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, k] = data;
const a = data.slice(2, 2 + n);
const d = new Int32Array(n);
let h = 0, t = 0;                              // deque of indices d[h..t-1], values decreasing
const out = [];
for (let i = 0; i < n; i++) {
  while (h < t && a[d[t - 1]] <= a[i]) t--;   // dominated: can never be the maximum
  d[t++] = i;
  if (d[h] <= i - k) h++;                     // the front left the window
  if (i >= k - 1) out.push(a[d[h]]);
}
console.log(out.join(' '));
