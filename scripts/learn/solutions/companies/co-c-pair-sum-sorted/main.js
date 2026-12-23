const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], t = data[1];
const a = data.slice(2, 2 + n);
let lo = 0, hi = n - 1, ans = '-1';
while (lo < hi) {
  const s = a[lo] + a[hi];
  if (s === t) { ans = `${lo} ${hi}`; break; }
  if (s < t) lo++; // a[lo] is too small for every partner left
  else hi--; // a[hi] is too big for every partner left
}
console.log(ans);
