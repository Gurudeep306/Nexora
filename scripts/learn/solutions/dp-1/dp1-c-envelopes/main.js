const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const e = [];
for (let i = 0; i < n; i++) e.push([v[1 + 2 * i], v[2 + 2 * i]]);
e.sort((x, y) => (x[0] !== y[0] ? x[0] - y[0] : y[1] - x[1]));   // equal widths: tall first
const tails = [];
for (const [, h] of e) {               // strict LIS on heights
  let lo = 0, hi = tails.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (tails[mid] < h) lo = mid + 1; else hi = mid;
  }
  tails[lo] = h;
}
console.log(tails.length);
