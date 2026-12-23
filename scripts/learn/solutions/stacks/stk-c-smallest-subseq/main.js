const s = require('fs').readFileSync(0, 'utf8').trim();
const last = {};
for (let i = 0; i < s.length; i++) last[s[i]] = i;
const st = [], used = new Set();
for (let i = 0; i < s.length; i++) {
  const c = s[i];
  if (used.has(c)) continue;
  while (st.length && st[st.length - 1] > c && last[st[st.length - 1]] > i) used.delete(st.pop());
  st.push(c);
  used.add(c);
}
console.log(st.join(''));
