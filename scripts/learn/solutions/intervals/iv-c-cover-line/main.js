const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const iv = [];
for (let i = 0; i < n; i++) iv.push([v[1 + 2 * i], v[2 + 2 * i]]);
const L = v[1 + 2 * n];
iv.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
let reach = 0, used = 0, i = 0, ok = true;
while (reach < L) {
  let best = reach;
  while (i < n && iv[i][0] <= reach) best = Math.max(best, iv[i++][1]);
  if (best === reach) { ok = false; break; }
  reach = best;
  used++;
}
console.log(ok ? String(used) : '-1');
