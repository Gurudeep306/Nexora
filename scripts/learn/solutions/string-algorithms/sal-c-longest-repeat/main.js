const s = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean)[0];
// Two moduli below 2^26 keep every product below 2^53 (exact in a double).
const M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;
const n = s.length;
const h1 = new Float64Array(n + 1), h2 = new Float64Array(n + 1);
const p1 = new Float64Array(n + 1), p2 = new Float64Array(n + 1);
p1[0] = p2[0] = 1;
for (let i = 0; i < n; i++) {
  const c = s.charCodeAt(i);
  h1[i + 1] = (h1[i] * B1 + c) % M1;
  h2[i + 1] = (h2[i] * B2 + c) % M2;
  p1[i + 1] = (p1[i] * B1) % M1;
  p2[i + 1] = (p2[i] * B2) % M2;
}
function repeats(L) {   // does some window of length L occur twice?
  const seen = new Set();
  for (let i = 0; i + L <= n; i++) {
    const a = (((h1[i + L] - h1[i] * p1[L]) % M1) + M1) % M1;
    const b = (((h2[i + L] - h2[i] * p2[L]) % M2) + M2) % M2;
    const key = a * M2 + b;
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}
let lo = 0, hi = n - 1;   // repeats(lo) is true
while (lo < hi) {
  const mid = (lo + hi + 1) >> 1;
  if (repeats(mid)) lo = mid;
  else hi = mid - 1;
}
console.log(String(lo));
