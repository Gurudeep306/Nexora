const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = Number(v[0]);
const out = [];
for (let i = 1; i <= t; i++) {
  const s = BigInt(v[i]);
  let lo = 0n, hi = 2000000000n;
  while (lo < hi) {
    const mid = (lo + hi) / 2n;
    if (mid * (mid + 1n) / 2n >= s) hi = mid;
    else lo = mid + 1n;
  }
  out.push(lo.toString());
}
console.log(out.join('\n'));
