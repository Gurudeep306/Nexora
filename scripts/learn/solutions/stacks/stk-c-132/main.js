const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const st = [];
let third = -Infinity, found = false;
for (let i = n - 1; i >= 0 && !found; i--) {
  if (a[i] < third) { found = true; break; }
  while (st.length && st[st.length - 1] < a[i]) third = st.pop();
  st.push(a[i]);
}
console.log(found ? 'YES' : 'NO');
