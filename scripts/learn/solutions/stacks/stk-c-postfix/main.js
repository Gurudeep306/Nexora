// BigInt keeps every 64-bit value exact; its division already rounds toward zero.
const toks = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).slice(1);
const st = [];
for (const t of toks) {
  if (t.length === 1 && '+-*/'.includes(t)) {
    const b = st.pop(), a = st.pop();
    st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : a / b);
  } else {
    st.push(BigInt(t));
  }
}
console.log(st[0].toString());
