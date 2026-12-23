const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], a = v.slice(1, 1 + n);
const best = a.slice();                // heaviest run ending exactly at i
let ans = 0;
for (let i = 0; i < n; i++) {
  for (let j = 0; j < i; j++)
    if (a[j] < a[i] && best[j] + a[i] > best[i]) best[i] = best[j] + a[i];
  ans = Math.max(ans, best[i]);
}
console.log(ans);
