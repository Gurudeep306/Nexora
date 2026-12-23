// N reaches 10^18, beyond the 2^53 a JS number holds exactly, so the maths is BigInt.
const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);

function countDigit(N, d) {              // times digit d is written in 1..N
  let tot = 0n;
  for (let p = 1n; p <= N; p *= 10n) {
    let high = N / (p * 10n);
    const cur = N / p % 10n, low = N % p;
    if (d === 0n) {
      if (high === 0n) break;
      high -= 1n;                        // a 0 here needs a non-zero digit above
      tot += high * p + (cur > 0n ? p : low + 1n);
    } else {
      tot += high * p + (cur > d ? p : cur === d ? low + 1n : 0n);
    }
  }
  return tot;
}

const q = Number(v[0]);
const out = [];
for (let i = 0; i < q; i++) out.push(countDigit(BigInt(v[1 + 2 * i]), BigInt(v[2 + 2 * i])).toString());
console.log(out.join('\n'));
