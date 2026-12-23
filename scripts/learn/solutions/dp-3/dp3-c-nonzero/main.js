const [N, Ks] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const K = Number(Ks);
function C(t, k) {                       // t choose k, for k <= 3 (stays below 2^53)
  if (k < 0 || k > t) return 0;
  if (k === 0) return 1;
  if (k === 1) return t;
  if (k === 2) return t * (t - 1) / 2;
  return t * (t - 1) * (t - 2) / 6;
}
const P9 = [1, 9, 81, 729];
const L = N.length;
let tot = 0n, used = 0;
for (let i = 0; i < L; i++) {
  const dig = N.charCodeAt(i) - 48, tail = L - 1 - i;
  for (let d = 0; d < dig; d++) {        // a smaller digit frees the tail
    const k = K - used - (d ? 1 : 0);
    if (k >= 0 && k <= tail) tot += BigInt(C(tail, k) * P9[k]);
  }
  if (dig) used++;
  if (used > K) break;
}
if (used === K) tot++;                   // N itself
console.log(tot.toString());
