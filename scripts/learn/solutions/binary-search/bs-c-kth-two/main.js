const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
let A = v.slice(1, 1 + n);
const m = v[1 + n];
let B = v.slice(2 + n, 2 + n + m);
const q = v[2 + n + m];
if (A.length > B.length) [A, B] = [B, A];
const a = A.length, b = B.length;
const out = [];
for (let t = 0; t < q; t++) {
  const k = v[3 + n + m + t];
  let lo = Math.max(0, k - b), hi = Math.min(k, a);
  for (;;) {
    const i = (lo + hi) >> 1, j = k - i;
    const aL = i ? A[i - 1] : -Infinity, aR = i < a ? A[i] : Infinity;
    const bL = j ? B[j - 1] : -Infinity, bR = j < b ? B[j] : Infinity;
    if (aL > bR) hi = i - 1;
    else if (bL > aR) lo = i + 1;
    else { out.push(Math.max(aL, bL)); break; }
  }
}
console.log(out.join('\n'));
