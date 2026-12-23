const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const all = [];
for (let i = 0; i < n; i++) all.push([data[1 + 2 * i], data[2 + 2 * i]]);
all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const p = all.filter((q, i) => i === 0 || q[0] !== all[i - 1][0] || q[1] !== all[i - 1][1]);
let s = 0;
if (p.length >= 3) {
  const h = [];
  for (const q of p) {                                            // lower hull
    while (h.length >= 2 && orient(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
    h.push(q);
  }
  for (let i = p.length - 2, t = h.length + 1; i >= 0; i--) {     // upper hull
    while (h.length >= t && orient(h[h.length - 2], h[h.length - 1], p[i]) <= 0) h.pop();
    h.push(p[i]);
  }
  h.pop();
  const k = h.length;
  if (k >= 3) for (let i = 0; i < k; i++) s += h[i][0] * h[(i + 1) % k][1] - h[(i + 1) % k][0] * h[i][1];
}
console.log(Math.floor(s / 2) + (s % 2 ? '.5' : ''));             // s ≥ 0: the hull is counter-clockwise
