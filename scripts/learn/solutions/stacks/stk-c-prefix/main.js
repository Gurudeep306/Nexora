const toks = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).slice(1);
const st = [];
for (let i = toks.length - 1; i >= 0; i--) {
  const t = toks[i];
  if (t.length === 1 && '+-*/'.includes(t)) {
    const a = st.pop(), b = st.pop();
    st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : a / b);
  } else {
    st.push(BigInt(t));
  }
}
console.log(st[0].toString());
