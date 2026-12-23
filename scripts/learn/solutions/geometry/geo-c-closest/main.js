const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let p = [];
for (let i = 0; i < n; i++) p.push([data[1 + 2 * i], data[2 + 2 * i]]);
p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const tmp = new Array(n);
let best = Infinity;

// p[l..r) is sorted by x; on return it is sorted by y.
function rec(l, r) {
  if (r - l <= 3) {
    for (let i = l; i < r; i++) for (let j = i + 1; j < r; j++) best = Math.min(best, dist2(p[i], p[j]));
    const part = p.slice(l, r).sort((a, b) => a[1] - b[1]);
    for (let i = l; i < r; i++) p[i] = part[i - l];
    return;
  }
  const m = (l + r) >> 1, midx = p[m][0];
  rec(l, m);
  rec(m, r);
  const merged = [];                                   // merge the halves by y
  for (let i = l, j = m; merged.length < r - l;) merged.push(j >= r || (i < m && p[i][1] <= p[j][1]) ? p[i++] : p[j++]);
  for (let i = l; i < r; i++) p[i] = merged[i - l];
  let k = 0;
  for (let i = l; i < r; i++) {
    if ((p[i][0] - midx) ** 2 >= best) continue;       // too far from the split line
    for (let j = k - 1; j >= 0 && (p[i][1] - tmp[j][1]) ** 2 < best; j--) best = Math.min(best, dist2(p[i], tmp[j]));
    tmp[k++] = p[i];
  }
}

rec(0, n);
console.log(String(best));
