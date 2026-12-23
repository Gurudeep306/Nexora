const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], K = v[1];
const a = Float64Array.from(v.slice(2, 2 + n)).sort();
let cnt = 0, i = 0, j = n - 1;
while (i < j) {
  if (a[i] + a[j] <= K) { cnt += j - i; i++; }
  else j--;
}
console.log(String(cnt));
