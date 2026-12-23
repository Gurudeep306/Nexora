const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);

function isSorted(i) {
  if (i >= n - 1) return true;                // 0 or 1 elements left
  return a[i] <= a[i + 1] && isSorted(i + 1);
}

console.log(isSorted(0) ? 'YES' : 'NO');
