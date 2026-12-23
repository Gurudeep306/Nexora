const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
const q = data[1 + n];

function find(lo, hi, x) {
  if (lo > hi) return -1;                     // empty range: not here
  const mid = lo + ((hi - lo) >> 1);
  if (a[mid] === x) return mid;
  if (x < a[mid]) return find(lo, mid - 1, x);
  return find(mid + 1, hi, x);
}

const out = [];
for (let i = 0; i < q; i++) out.push(find(0, n - 1, data[2 + n + i]));
console.log(out.join(' '));
