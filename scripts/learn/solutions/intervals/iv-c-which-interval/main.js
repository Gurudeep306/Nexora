const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const S = new Array(n), E = new Array(n);
for (let i = 0; i < n; i++) { S[i] = v[1 + 2 * i]; E[i] = v[2 + 2 * i]; }
const p = 1 + 2 * n, q = v[p];
const out = [];
for (let t = 0; t < q; t++) {
  const x = v[p + 1 + t];
  let lo = 0, hi = n;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (S[mid] <= x) lo = mid + 1; else hi = mid; }
  const i = lo - 1;
  out.push(i >= 0 && x <= E[i] ? S[i] + ' ' + E[i] : '-1');
}
console.log(out.join('\n'));
