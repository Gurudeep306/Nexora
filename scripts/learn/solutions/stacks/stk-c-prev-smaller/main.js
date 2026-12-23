const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const res = [], st = [];
for (const x of a) {
  while (st.length && st[st.length - 1] >= x) st.pop();
  res.push(st.length ? st[st.length - 1] : -1);
  st.push(x);
}
console.log(res.join(' '));
