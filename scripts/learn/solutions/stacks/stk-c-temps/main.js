const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const res = new Array(n).fill(0), st = [];
for (let i = 0; i < n; i++) {
  while (st.length && a[st[st.length - 1]] < a[i]) { const j = st.pop(); res[j] = i - j; }
  st.push(i);
}
console.log(res.join(' '));
