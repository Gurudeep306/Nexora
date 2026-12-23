const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const a = data.slice(2, 2 + n);
const cnt = new Map();
for (let i = 0; i < k; i++) cnt.set(a[i], (cnt.get(a[i]) || 0) + 1);
const out = [cnt.size];
for (let i = k; i < n; i++) {
  cnt.set(a[i], (cnt.get(a[i]) || 0) + 1); // the new day enters
  const left = cnt.get(a[i - k]) - 1; // the old day leaves
  if (left === 0) cnt.delete(a[i - k]); else cnt.set(a[i - k], left);
  out.push(cnt.size);
}
console.log(out.join(' '));
