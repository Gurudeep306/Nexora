const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, lim] = data;
const a = data.slice(2, 2 + n);
const mx = new Int32Array(n), mn = new Int32Array(n);
let xh = 0, xt = 0, nh = 0, nt = 0;           // mx: decreasing values, mn: increasing values
let lo = 0, total = 0;                        // total stays below 2^53
for (let hi = 0; hi < n; hi++) {
  while (xh < xt && a[mx[xt - 1]] <= a[hi]) xt--;
  while (nh < nt && a[mn[nt - 1]] >= a[hi]) nt--;
  mx[xt++] = hi;
  mn[nt++] = hi;
  while (a[mx[xh]] - a[mn[nh]] > lim) {
    lo++;
    if (mx[xh] < lo) xh++;
    if (mn[nh] < lo) nh++;
  }
  total += hi - lo + 1;                       // every start from lo to hi is valid
}
console.log(String(total));
