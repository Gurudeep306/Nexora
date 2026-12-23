const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const L = new Float64Array(n), R = new Float64Array(n);
for (let i = 0; i < n; i++) {
  const p = v[1 + 2 * i], r = v[2 + 2 * i];
  L[i] = p - r;
  R[i] = p + r;
}
L.sort();
R.sort();
let cnt = 0, best = 0, j = 0, at = L[0];
for (const x of L) {
  while (R[j] < x) { j++; cnt--; }
  if (++cnt > best) { best = cnt; at = x; }
}
console.log(best + ' ' + at);
