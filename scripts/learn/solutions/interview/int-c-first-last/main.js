const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
// first index in [0, n] whose value is >= x (strict false) or > x (strict true)
const bound = (x, strict) => {
  let lo = 0, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (strict ? a[mid] > x : a[mid] >= x) hi = mid; else lo = mid + 1;
  }
  return lo;
};
const q = data[1 + n];
const out = [];
for (let i = 0; i < q; i++) {
  const x = data[2 + n + i];
  const lo = bound(x, false), hi = bound(x, true);
  out.push(lo < hi ? `${lo} ${hi - 1}` : '-1 -1');
}
console.log(out.join('\n'));
