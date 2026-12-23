const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const MOD = 1000000007n;
const L = new Array(n), R = new Array(n);
let st = [];
for (let i = 0; i < n; i++) {
  while (st.length && a[st[st.length - 1]] >= a[i]) st.pop();
  L[i] = i - (st.length ? st[st.length - 1] : -1);
  st.push(i);
}
st = [];
for (let i = n - 1; i >= 0; i--) {
  while (st.length && a[st[st.length - 1]] > a[i]) st.pop();
  R[i] = (st.length ? st[st.length - 1] : n) - i;
  st.push(i);
}
let total = 0n;
for (let i = 0; i < n; i++) total = (total + BigInt(a[i]) * BigInt(L[i]) * BigInt(R[i])) % MOD;
console.log(total.toString());
