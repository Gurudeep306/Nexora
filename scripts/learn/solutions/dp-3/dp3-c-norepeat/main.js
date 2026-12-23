// Counts reach 10^18, beyond the 2^53 a JS number holds exactly, so they are BigInt.
const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const P9 = [1n];
for (let i = 1; i < 20; i++) P9.push(P9[i - 1] * 9n);

function upto(N) {                       // numbers in [0, N] with no twin digits
  if (N < 0n) return 0n;
  const D = N.toString(), L = D.length;
  let tot = 1n;                          // the number 0
  for (let len = 1; len < L; len++) tot += P9[len];
  for (let i = 0; i < L; i++) {
    const dig = D.charCodeAt(i) - 48, tail = L - 1 - i;
    for (let d = i === 0 ? 1 : 0; d < dig; d++)
      if (i === 0 || d !== D.charCodeAt(i - 1) - 48) tot += P9[tail];
    if (i > 0 && D[i] === D[i - 1]) return tot;   // N's own prefix has a twin
  }
  return tot + (N > 0n ? 1n : 0n);       // N itself (0 was counted already)
}

const q = Number(v[0]);
const out = [];
for (let i = 0; i < q; i++) out.push((upto(BigInt(v[2 + 2 * i])) - upto(BigInt(v[1 + 2 * i]) - 1n)).toString());
console.log(out.join('\n'));
