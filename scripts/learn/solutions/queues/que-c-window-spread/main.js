const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, k] = data;
const a = data.slice(2, 2 + n);
const mx = new Int32Array(n), mn = new Int32Array(n);
let xh = 0, xt = 0, nh = 0, nt = 0;        // mx: decreasing values, mn: increasing values
let total = 0;                             // stays below 2^53, so it is exact
for (let i = 0; i < n; i++) {
  while (xh < xt && a[mx[xt - 1]] <= a[i]) xt--;
  while (nh < nt && a[mn[nt - 1]] >= a[i]) nt--;
  mx[xt++] = i;
  mn[nt++] = i;
  if (mx[xh] <= i - k) xh++;
  if (mn[nh] <= i - k) nh++;
  if (i >= k - 1) total += a[mx[xh]] - a[mn[nh]];
}
console.log(String(total));
