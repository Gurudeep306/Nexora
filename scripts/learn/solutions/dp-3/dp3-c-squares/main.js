const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], g = v[1];
const P = new Float64Array(n + 1);
for (let i = 0; i < n; i++) P[i + 1] = P[i] + v[2 + i];
let prev = new Float64Array(n + 1).fill(Infinity), cur;
prev[0] = 0;
function solve(lo, hi, olo, ohi) {
  if (lo > hi) return;
  const mid = (lo + hi) >> 1;
  let best = Infinity, opt = olo;
  for (let j = olo; j <= Math.min(mid - 1, ohi); j++) {
    if (prev[j] === Infinity) continue;
    const s = P[mid] - P[j], c = prev[j] + s * s;   // one day doing tasks j..mid-1 (below 2^53)
    if (c < best) { best = c; opt = j; }
  }
  cur[mid] = best;
  solve(lo, mid - 1, olo, opt);                     // the best split never moves left
  solve(mid + 1, hi, opt, ohi);
}
for (let d = 0; d < g; d++) {
  cur = new Float64Array(n + 1).fill(Infinity);
  solve(1, n, 0, n - 1);
  prev = cur;
}
console.log(String(prev[n]));
