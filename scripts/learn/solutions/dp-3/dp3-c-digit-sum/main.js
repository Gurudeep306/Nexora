// Numbers reach 10^18, beyond the 2^53 a JS number holds exactly, so counts are BigInt.
const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const W = [];                        // W[t][s]: strings of t free digits with digit sum s
for (let t = 0; t < 19; t++) W.push(new Array(172).fill(0n));
W[0][0] = 1n;
for (let t = 1; t < 19; t++)
  for (let s = 0; s <= 171; s++)
    for (let d = 0; d <= 9 && d <= s; d++) W[t][s] += W[t - 1][s - d];

function upto(N, S) {                // numbers in [0, N] with digit sum S; N is a BigInt
  if (N < 0n) return 0n;
  const D = N.toString();
  const L = D.length;
  let tot = 0n, used = 0;
  for (let i = 0; i < L; i++) {
    const dig = D.charCodeAt(i) - 48, tail = L - 1 - i;
    for (let d = 0; d < dig; d++) {  // a smaller digit here frees the tail
      const need = S - used - d;
      if (need >= 0 && need <= 9 * tail) tot += W[tail][need];
    }
    used += dig;
    if (used > S) return tot;
  }
  return tot + (used === S ? 1n : 0n);   // N itself
}

const q = Number(v[0]);
const out = [];
for (let i = 0; i < q; i++) {
  const a = BigInt(v[1 + 3 * i]), b = BigInt(v[2 + 3 * i]), S = Number(v[3 + 3 * i]);
  out.push((upto(b, S) - upto(a - 1n, S)).toString());
}
console.log(out.join('\n'));
