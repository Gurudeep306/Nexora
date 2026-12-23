const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
const cnt = new Map();
for (let i = 0; i < k; i++) cnt.set(a[i], (cnt.get(a[i]) ?? 0) + 1);
const out = [cnt.size];
for (let r = k; r < n; r++) {
  cnt.set(a[r], (cnt.get(a[r]) ?? 0) + 1);
  const d = a[r - k];
  const c = cnt.get(d) - 1;
  if (c === 0) cnt.delete(d); else cnt.set(d, c);
  out.push(cnt.size);
}
console.log(out.join(' '));
