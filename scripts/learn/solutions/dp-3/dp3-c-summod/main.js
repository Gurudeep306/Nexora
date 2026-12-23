// Counts reach 10^18, beyond the 2^53 a JS number holds exactly, so they are BigInt.
const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);

function upto(N, k) {                    // numbers in [0, N] with digit sum divisible by k
  if (N < 0n) return 0n;
  const D = N.toString(), L = D.length;
  const fr = [];                         // fr[t][r]: t free digits with sum ≡ r
  for (let t = 0; t < L; t++) fr.push(new Array(k).fill(0n));
  fr[0][0] = 1n;
  for (let t = 1; t < L; t++)
    for (let r = 0; r < k; r++) {
      const w = fr[t - 1][r];
      if (w) for (let d = 0; d < 10; d++) fr[t][(r + d) % k] += w;
    }
  let tot = 0n, used = 0;
  for (let i = 0; i < L; i++) {
    const dig = D.charCodeAt(i) - 48, tail = L - 1 - i;
    for (let d = 0; d < dig; d++) tot += fr[tail][((-(used + d)) % k + k) % k];
    used += dig;
  }
  return tot + (used % k === 0 ? 1n : 0n);   // N itself
}

const q = Number(v[0]);
const out = [];
for (let i = 0; i < q; i++) {
  const a = BigInt(v[1 + 3 * i]), b = BigInt(v[2 + 3 * i]), k = Number(v[3 + 3 * i]);
  out.push((upto(b, k) - upto(a - 1n, k)).toString());
}
console.log(out.join('\n'));
