const t = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const k = Number(t[0]), a = t[1], b = t[2];
const n = a.length, m = b.length;
if (Math.abs(n - m) > k) console.log(-1);
else {
  const BIG = k + 1;
  let prev = new Int32Array(m + 1).fill(BIG), cur = new Int32Array(m + 1).fill(BIG);
  for (let j = 0; j <= Math.min(m, k); j++) prev[j] = j;
  for (let i = 1; i <= n; i++) {
    const lo = Math.max(0, i - k), hi = Math.min(m, i + k);
    for (let j = lo; j <= hi; j++) {
      if (j === 0) { cur[0] = Math.min(i, BIG); continue; }
      let v;
      if (a[i - 1] === b[j - 1]) v = prev[j - 1];
      else {
        const up = j <= i - 1 + k ? prev[j] : BIG;        // inside the previous band?
        const left = j - 1 >= lo ? cur[j - 1] : BIG;      // inside this band?
        v = 1 + Math.min(up, left, prev[j - 1]);
      }
      cur[j] = Math.min(v, BIG);
    }
    [prev, cur] = [cur, prev];
  }
  console.log(prev[m] <= k ? prev[m] : -1);
}
