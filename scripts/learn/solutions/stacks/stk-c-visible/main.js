const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const res = new Array(n), st = [];
for (let i = n - 1; i >= 0; i--) {
  let cnt = 0;
  while (st.length && st[st.length - 1] < a[i]) { st.pop(); cnt++; }
  if (st.length) cnt++;
  res[i] = cnt;
  st.push(a[i]);
}
console.log(res.join(' '));
