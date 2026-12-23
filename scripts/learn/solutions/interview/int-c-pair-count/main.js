const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], T = data[1];
const a = Float64Array.from(data.slice(2, 2 + n)).sort();
let i = 0, j = n - 1, cnt = 0;
while (i < j) {
  if (a[i] + a[j] <= T) { cnt += j - i; i++; } // a[i] fits with all of a[i+1..j]
  else j--; // a[j] fits with nobody left
}
console.log(String(cnt));
