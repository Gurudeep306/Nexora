const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = Float64Array.from(v.slice(1, 1 + n)).sort();
let distinct = 1, ans = a[n - 1];
for (let i = n - 2; i >= 0; i--) {
  if (a[i] !== a[i + 1] && ++distinct === 3) { ans = a[i]; break; }
}
console.log(String(ans));
