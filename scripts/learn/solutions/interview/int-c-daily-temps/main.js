const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n), ans = new Array(n).fill(0), st = [];
for (let i = 0; i < n; i++) {
  while (st.length && a[st[st.length - 1]] < a[i]) { const j = st.pop(); ans[j] = i - j; } // first warmer day
  st.push(i); // today waits too
}
console.log(ans.join(' '));
