const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const res = new Array(n).fill(-1);
const st = [];
for (let k = 0; k < 2 * n; k++) {
  const i = k % n;
  while (st.length && a[st[st.length - 1]] < a[i]) res[st.pop()] = a[i];
  if (k < n) st.push(i);
}
console.log(res.join(' '));
