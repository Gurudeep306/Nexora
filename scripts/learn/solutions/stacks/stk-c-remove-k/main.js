const [num, ks] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
let k = Number(ks);
const st = [];
for (const d of num) {
  while (k > 0 && st.length && st[st.length - 1] > d) { st.pop(); k--; }
  st.push(d);
}
st.length -= k;
const s = st.join('').replace(/^0+/, '');
console.log(s || '0');
