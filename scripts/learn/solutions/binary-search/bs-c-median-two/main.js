const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
let A = v.slice(1, 1 + n);
const m = v[1 + n];
let B = v.slice(2 + n, 2 + n + m);
if (A.length > B.length) [A, B] = [B, A];
const a = A.length, b = B.length, half = (a + b + 1) >> 1;
let lo = 0, hi = a, t = 0;
while (lo <= hi) {
  const i = (lo + hi) >> 1, j = half - i;
  const aL = i ? A[i - 1] : -Infinity, aR = i < a ? A[i] : Infinity;
  const bL = j ? B[j - 1] : -Infinity, bR = j < b ? B[j] : Infinity;
  if (aL > bR) hi = i - 1;
  else if (bL > aR) lo = i + 1;
  else { t = (a + b) % 2 ? 2 * Math.max(aL, bL) : Math.max(aL, bL) + Math.min(aR, bR); break; }
}
if (t % 2 === 0) console.log(String(t / 2));
else console.log((t < 0 ? '-' : '') + Math.floor(Math.abs(t) / 2) + '.5');
