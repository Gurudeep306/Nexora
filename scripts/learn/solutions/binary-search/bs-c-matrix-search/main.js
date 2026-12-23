const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const r = v[0], c = v[1], q = v[2];
const M = [];
for (let i = 0; i < r; i++) M.push(v.slice(3 + i * c, 3 + (i + 1) * c));
const out = [];
for (let t = 0; t < q; t++) {
  const x = v[3 + r * c + t];
  let lo = 0, hi = r * c - 1, ok = false;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const val = M[Math.floor(mid / c)][mid % c];
    if (val === x) { ok = true; break; }
    if (val < x) lo = mid + 1; else hi = mid - 1;
  }
  out.push(ok ? 'YES' : 'NO');
}
console.log(out.join('\n'));
