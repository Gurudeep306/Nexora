const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
let cnt = 0;
const st = [[0, n - 1]];
while (st.length) {
  const [lo, hi] = st.pop();
  if (lo >= hi) continue;
  const p = a[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    cnt++;
    if (a[j] <= p) { i++; const t = a[i]; a[i] = a[j]; a[j] = t; }
  }
  const t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;
  st.push([i + 2, hi], [lo, i]);
}
console.log(String(cnt));
