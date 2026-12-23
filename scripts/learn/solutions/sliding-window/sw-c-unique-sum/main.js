const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const inside = new Uint8Array(10001);
let s = 0, best = 0, l = 0;
for (let r = 0; r < n; r++) {
  while (inside[a[r]]) { inside[a[l]] = 0; s -= a[l]; l++; }
  inside[a[r]] = 1;
  s += a[r];
  if (s > best) best = s;
}
console.log(String(best));
