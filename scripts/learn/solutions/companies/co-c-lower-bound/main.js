const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
const q = data[1 + n];
const out = [];
for (let t = 0; t < q; t++) {
  const x = data[2 + n + t];
  let lo = 0, hi = n; // before lo: < x; from hi: >= x
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] < x) lo = mid + 1; else hi = mid;
  }
  out.push(lo);
}
console.log(out.join('\n'));
