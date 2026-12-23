const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const st = [];
let best = 0;
for (let i = 0; i <= n; i++) {
  const h = i === n ? 0 : a[i];
  while (st.length && a[st[st.length - 1]] >= h) {
    const height = a[st.pop()];
    const width = st.length ? i - st[st.length - 1] - 1 : i;
    best = Math.max(best, height * width);           // below 2^53, exact
  }
  st.push(i);
}
console.log(String(best));
