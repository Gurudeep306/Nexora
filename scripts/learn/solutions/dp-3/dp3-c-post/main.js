const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const x = v.slice(2, 2 + n);
const P = new Float64Array(n + 1);
for (let i = 0; i < n; i++) P[i + 1] = P[i] + x[i];
const cost = (j, i) => {                          // villages j..i-1 share an office at their median
  const m = (j + i - 1) >> 1;
  return x[m] * (m - j) - (P[m] - P[j]) + (P[i] - P[m + 1]) - x[m] * (i - 1 - m);
};
let prev = new Float64Array(n + 1).fill(Infinity), cur;
prev[0] = 0;
function solve(lo, hi, olo, ohi) {
  if (lo > hi) return;
  const mid = (lo + hi) >> 1;
  let best = Infinity, opt = olo;
  for (let j = olo; j <= Math.min(mid - 1, ohi); j++) {
    if (prev[j] === Infinity) continue;
    const c = prev[j] + cost(j, mid);
    if (c < best) { best = c; opt = j; }
  }
  cur[mid] = best;
  solve(lo, mid - 1, olo, opt);
  solve(mid + 1, hi, opt, ohi);
}
for (let d = 0; d < k; d++) {
  cur = new Float64Array(n + 1).fill(Infinity);
  solve(1, n, 0, n - 1);
  prev = cur;
}
console.log(String(prev[n]));
