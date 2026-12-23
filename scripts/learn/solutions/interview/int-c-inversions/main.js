const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let a = Float64Array.from(data.slice(1, 1 + n));
let tmp = new Float64Array(n);
let c = 0;
for (let w = 1; w < n; w *= 2) { // bottom-up merge sort
  for (let lo = 0; lo < n; lo += 2 * w) {
    const mid = Math.min(lo + w, n), hi = Math.min(lo + 2 * w, n);
    let i = lo, j = mid, k = lo;
    while (i < mid && j < hi) {
      if (a[i] <= a[j]) tmp[k++] = a[i++]; // ties: left first
      else { c += mid - i; tmp[k++] = a[j++]; } // a[j] beats the rest of the left half
    }
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
  }
  [a, tmp] = [tmp, a];
}
console.log(String(c));
