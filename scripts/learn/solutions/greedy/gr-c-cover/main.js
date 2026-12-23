const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], T = v[1];
const c = [];
for (let i = 0; i < n; i++) c.push([v[2 + 2 * i], v[3 + 2 * i]]);
c.sort((a, b) => a[0] - b[0]);                  // by start
let covered = 0, used = 0, k = 0, ans = null;
while (covered < T) {
  let best = covered;
  while (k < n && c[k][0] <= covered) best = Math.max(best, c[k++][1]);
  if (best === covered) { ans = -1; break; }    // nothing crosses covered
  covered = best; used++;
}
console.log(String(ans === null ? used : ans));
