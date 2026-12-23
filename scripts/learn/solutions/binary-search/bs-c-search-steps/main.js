const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], q = v[1];
const a = v.slice(2, 2 + n);
const out = [];
for (let t = 0; t < q; t++) {
  const x = v[2 + n + t];
  let lo = 0, hi = n - 1;
  const seq = [];
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    seq.push(mid);
    if (a[mid] === x) break;
    if (a[mid] < x) lo = mid + 1;
    else hi = mid - 1;
  }
  out.push(seq.join(' '));
}
console.log(out.join('\n'));
