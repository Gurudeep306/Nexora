const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const st = [];
for (const x of a) {
  let alive = true;
  while (alive && x < 0 && st.length && st[st.length - 1] > 0) {
    const t = st[st.length - 1];
    if (t < -x) st.pop();
    else { if (t === -x) st.pop(); alive = false; }
  }
  if (alive) st.push(x);
}
console.log(st.length ? st.join(' ') : 'EMPTY');
