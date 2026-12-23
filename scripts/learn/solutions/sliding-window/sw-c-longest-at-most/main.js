const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]), S = Number(data[1]);     // S ≤ 1e15 < 2^53: exact
const a = data.slice(2, 2 + n).map(Number);
let s = 0, l = 0, best = 0;
for (let r = 0; r < n; r++) {
  s += a[r];
  while (s > S) s -= a[l++];
  if (r - l + 1 > best) best = r - l + 1;
}
console.log(String(best));
