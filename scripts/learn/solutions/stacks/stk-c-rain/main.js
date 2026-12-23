const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const st = [];
let water = 0;
for (let i = 0; i < n; i++) {
  while (st.length && a[st[st.length - 1]] < a[i]) {
    const floor = a[st.pop()];
    if (!st.length) break;
    const left = st[st.length - 1];
    water += (Math.min(a[left], a[i]) - floor) * (i - left - 1);
  }
  st.push(i);
}
console.log(String(water));
