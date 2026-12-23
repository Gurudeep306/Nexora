const [num, ks] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
let k = Number(ks);
const st = [];
for (const d of num) {
  while (k && st.length && st[st.length - 1] > d) { st.pop(); k--; }   // a bigger digit before a smaller one
  st.push(d);
}
st.length -= k;                                 // leftover removals from the end
console.log(st.join('').replace(/^0+/, '') || '0');
