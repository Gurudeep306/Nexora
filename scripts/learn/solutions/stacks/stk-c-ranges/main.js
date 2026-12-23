const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
function sumMin(b) {
  const L = new Array(n), R = new Array(n);
  let st = [];
  for (let i = 0; i < n; i++) {
    while (st.length && b[st[st.length - 1]] >= b[i]) st.pop();
    L[i] = i - (st.length ? st[st.length - 1] : -1);
    st.push(i);
  }
  st = [];
  for (let i = n - 1; i >= 0; i--) {
    while (st.length && b[st[st.length - 1]] > b[i]) st.pop();
    R[i] = (st.length ? st[st.length - 1] : n) - i;
    st.push(i);
  }
  let s = 0n;
  for (let i = 0; i < n; i++) s += BigInt(b[i]) * BigInt(L[i] * R[i]);
  return s;
}
console.log((-sumMin(a.map((x) => -x)) - sumMin(a)).toString());
