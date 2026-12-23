const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, k] = data;
const a = data.slice(2, 2 + n);
const best = new Float64Array(n);
const d = new Int32Array(n);
let h = 0, t = 0;                                 // indices, best values decreasing
for (let i = 0; i < n; i++) {
  if (h < t && d[h] < i - k) h++;                 // out of jumping range
  best[i] = a[i] + (h < t ? best[d[h]] : 0);
  while (h < t && best[d[t - 1]] <= best[i]) t--;
  d[t++] = i;
}
console.log(String(best[n - 1]));
