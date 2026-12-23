const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], q = v[1];
const a = Float64Array.from(v.slice(2, 2 + n)).sort();
function bound(x, upper) {
  let lo = 0, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] < x || (upper && a[mid] === x)) lo = mid + 1; else hi = mid;
  }
  return lo;
}
const out = [];
let p = 2 + n;
for (let t = 0; t < q; t++) {
  const l = v[p], r = v[p + 1];
  p += 2;
  out.push(bound(r, true) - bound(l, false));
}
console.log(out.join('\n'));
