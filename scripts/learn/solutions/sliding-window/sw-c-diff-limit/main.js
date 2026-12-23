const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], lim = v[1];
const a = v.slice(2, 2 + n);
const mx = new Int32Array(n), mn = new Int32Array(n);
let xh = 0, xt = 0, nh = 0, nt = 0, l = 0, best = 0;
for (let r = 0; r < n; r++) {
  while (xt > xh && a[mx[xt - 1]] <= a[r]) xt--;
  mx[xt++] = r;
  while (nt > nh && a[mn[nt - 1]] >= a[r]) nt--;
  mn[nt++] = r;
  while (a[mx[xh]] - a[mn[nh]] > lim) {
    l++;
    if (mx[xh] < l) xh++;
    if (mn[nh] < l) nh++;
  }
  if (r - l + 1 > best) best = r - l + 1;
}
console.log(String(best));
