const s = require('fs').readFileSync(0, 'utf8').trim();
const st = [0];
for (const c of s) {
  if (c === '(') st.push(0);
  else {
    const v = st.pop();
    st[st.length - 1] += Math.max(2 * v, 1);
  }
}
console.log(String(st[0]));
