const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);

function best(lo, hi) {
  if (lo === hi) return a[lo];
  const mid = (lo + hi) >> 1;
  let s = 0, L = -Infinity, R = -Infinity;
  for (let i = mid; i >= lo; i--) { s += a[i]; L = Math.max(L, s); }       // best suffix of the left
  s = 0;
  for (let i = mid + 1; i <= hi; i++) { s += a[i]; R = Math.max(R, s); }   // best prefix of the right
  return Math.max(best(lo, mid), best(mid + 1, hi), L + R);                 // |sum| <= 1e14: exact
}

console.log(String(best(0, n - 1)));
