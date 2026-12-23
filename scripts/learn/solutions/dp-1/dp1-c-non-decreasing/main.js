const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const tails = [];
for (let i = 1; i <= n; i++) {
  const x = v[i];
  let lo = 0, hi = tails.length;       // first tail > x
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (tails[mid] <= x) lo = mid + 1; else hi = mid;
  }
  tails[lo] = x;
}
console.log(tails.length);
