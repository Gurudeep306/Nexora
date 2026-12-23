const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const MOD = 1000000007n;
const st = [];
for (let i = t.length - 1; i >= 0; i--) {      // right to left
  const x = t[i];
  if (x === '+' || x === '-' || x === '*') {
    const a = st.pop();                        // first operand
    const b = st.pop();                        // second operand
    st.push(x === '+' ? (a + b) % MOD : x === '-' ? (((a - b) % MOD) + MOD) % MOD : (a * b) % MOD);
  } else st.push(BigInt(x) % MOD);
}
console.log(String(st[0]));
