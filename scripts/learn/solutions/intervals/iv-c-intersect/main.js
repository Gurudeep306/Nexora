const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const p = 1 + 2 * n, m = v[p];
const out = [];
let i = 0, j = 0;
while (i < n && j < m) {
  const as = v[1 + 2 * i], ae = v[2 + 2 * i], bs = v[p + 1 + 2 * j], be = v[p + 2 + 2 * j];
  const lo = Math.max(as, bs), hi = Math.min(ae, be);
  if (lo <= hi) out.push(lo + ' ' + hi);
  if (ae < be) i++; else j++;
}
console.log([out.length, ...out].join('\n'));
