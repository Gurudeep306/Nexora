const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = Float64Array.from(data.slice(1, 1 + n)).sort();
let res = 0;
for (let i = 0; i < n; i++) {
  if (i && a[i] === a[i - 1]) continue; // same smallest value: same triples
  let lo = i + 1, hi = n - 1;
  while (lo < hi) {
    const t = a[i] + a[lo] + a[hi];
    if (t < 0) lo++;
    else if (t > 0) hi--;
    else {
      res++;
      const x = a[lo], y = a[hi];
      while (lo < hi && a[lo] === x) lo++; // skip copies of this pair
      while (lo < hi && a[hi] === y) hi--;
    }
  }
}
console.log(String(res));
