const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = Number(v[0]);
const out = [];
for (let i = 1; i <= t; i++) {
  const x = BigInt(v[i]);
  let lo = 0, hi = 1000000;
  while (lo < hi) {
    const mid = lo + Math.ceil((hi - lo) / 2);
    const m = BigInt(mid);
    if (m * m * m <= x) lo = mid;
    else hi = mid - 1;
  }
  out.push(lo);
}
console.log(out.join('\n'));
