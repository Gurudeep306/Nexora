const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const a = data.slice(2, 2 + n);
let cur = 0;
for (let i = 0; i < k; i++) cur += a[i]; // the first window (|sum| <= 2*10^14: exact)
let best = cur;
for (let i = k; i < n; i++) {
  cur += a[i] - a[i - k]; // add the new value, drop the oldest
  if (cur > best) best = cur;
}
console.log(String(best));
