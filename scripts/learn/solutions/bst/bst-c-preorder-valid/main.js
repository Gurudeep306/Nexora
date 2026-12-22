const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

const n = Number(data[pos++]);
const st = [];
let low = -Infinity, ok = true;
for (let i = 0; i < n; i++) {
    const x = Number(data[pos++]);
    if (x < low) ok = false;
    while (st.length && st[st.length - 1] < x) low = st.pop();
    st.push(x);
}
console.log(ok ? 'YES' : 'NO');
