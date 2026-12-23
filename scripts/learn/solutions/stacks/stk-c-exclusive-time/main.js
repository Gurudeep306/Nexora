const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const [n, m] = lines[0].trim().split(/\s+/).map(Number);
const res = new Array(n).fill(0), st = [];
let prev = 0;
for (let i = 1; i <= m; i++) {
  const [ids, kind, ts] = lines[i].trim().split(/\s+/);
  const id = Number(ids), t = Number(ts);
  if (kind === 'start') {
    if (st.length) res[st[st.length - 1]] += t - prev;
    st.push(id);
    prev = t;
  } else {
    res[st.pop()] += t - prev + 1;
    prev = t + 1;
  }
}
console.log(res.join(' '));
