const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const k = v[0], D = v[1];
let p = 2;
const busy = [];
for (let i = 0; i < k; i++) {
  const m = v[p];
  for (let j = 0; j < m; j++) busy.push([v[p + 1 + 2 * j], v[p + 2 + 2 * j]]);
  p += 1 + 2 * m;
}
busy.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
const out = [];
let t = 0;
for (const [s, e] of busy) {
  if (s > t) out.push(t + ' ' + s);
  t = Math.max(t, e);
}
if (t < D) out.push(t + ' ' + D);
console.log([out.length, ...out].join('\n'));
