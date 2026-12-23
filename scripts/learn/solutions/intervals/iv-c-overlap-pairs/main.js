const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const E = new Float64Array(n);
for (let i = 0; i < n; i++) E[i] = v[2 + 2 * i];
E.sort();
let apart = 0;
for (let i = 0; i < n; i++) {
  const s = v[1 + 2 * i];
  let lo = 0, hi = n;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (E[mid] < s) lo = mid + 1; else hi = mid; }
  apart += lo;
}
console.log(String((n * (n - 1)) / 2 - apart));
