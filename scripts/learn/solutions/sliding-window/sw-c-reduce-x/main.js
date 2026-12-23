const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]), x = Number(data[1]);     // x ≤ 1e15 < 2^53
const a = data.slice(2, 2 + n).map(Number);
let total = 0;
for (const v of a) total += v;
const target = total - x;
if (target < 0) {
  console.log('-1');
} else {
  let s = 0, l = 0, best = target === 0 ? 0 : -1;
  for (let r = 0; r < n; r++) {
    s += a[r];
    while (s > target && l <= r) s -= a[l++];
    if (s === target && r - l + 1 > best) best = r - l + 1;
  }
  console.log(String(best < 0 ? -1 : n - best));
}
