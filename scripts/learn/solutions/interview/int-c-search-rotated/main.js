const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
const find = (x) => {
  let lo = 0, hi = n - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === x) return mid;
    if (a[lo] <= a[mid]) { // left half is sorted
      if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
    } else { // right half is sorted
      if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
    }
  }
  return -1;
};
const q = data[1 + n];
const out = [];
for (let i = 0; i < q; i++) out.push(find(data[2 + n + i]));
console.log(out.join('\n'));
