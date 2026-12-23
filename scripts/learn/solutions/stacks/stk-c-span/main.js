const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const res = [], st = [];
for (let i = 0; i < n; i++) {
  while (st.length && a[st[st.length - 1]] <= a[i]) st.pop();
  res.push(st.length ? i - st[st.length - 1] : i + 1);
  st.push(i);
}
console.log(res.join(' '));
