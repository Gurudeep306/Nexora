const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(v[0]);
const pushed = v.slice(1, 1 + n), popped = v.slice(1 + n, 1 + 2 * n);
const st = [];
let j = 0;
for (const x of pushed) {
  st.push(x);
  while (st.length && st[st.length - 1] === popped[j]) { st.pop(); j++; }
}
console.log(j === n ? 'YES' : 'NO');
