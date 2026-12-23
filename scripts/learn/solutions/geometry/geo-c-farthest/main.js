const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const all = [];
for (let i = 0; i < n; i++) all.push([data[1 + 2 * i], data[2 + 2 * i]]);
all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const p = all.filter((q, i) => i === 0 || q[0] !== all[i - 1][0] || q[1] !== all[i - 1][1]);
let h = [];
if (p.length < 3) h = p;
else {
  for (const q of p) {
    while (h.length >= 2 && orient(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
    h.push(q);
  }
  for (let i = p.length - 2, t = h.length + 1; i >= 0; i--) {
    while (h.length >= t && orient(h[h.length - 2], h[h.length - 1], p[i]) <= 0) h.pop();
    h.push(p[i]);
  }
  h.pop();
}
const k = h.length;
let best = 0;
if (k <= 2) best = dist2(h[0], h[k - 1]);
else {
  for (let i = 0, j = 1; i < k; i++) {
    const i2 = (i + 1) % k;
    // move the caliper while the next corner is farther from edge i → i2
    while (orient(h[i], h[i2], h[(j + 1) % k]) > orient(h[i], h[i2], h[j])) j = (j + 1) % k;
    best = Math.max(best, dist2(h[i], h[j]), dist2(h[i2], h[j]));
  }
}
console.log(String(best));
