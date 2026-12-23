const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
const ans = new Array(n).fill(-1), st = [];
for (let i = 0; i < n; i++) {
  while (st.length && a[st[st.length - 1]] < a[i]) ans[st.pop()] = a[i]; // a[i] answers them
  st.push(i); // i waits for its answer
}
console.log(ans.join(' '));
