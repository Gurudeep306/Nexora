const s = require('fs').readFileSync(0, 'utf8').trim();
const last = {};
for (let i = 0; i < s.length; i++) last[s[i]] = i;
const st = [];
const inside = new Set();
for (let i = 0; i < s.length; i++) {
  const c = s[i];
  if (inside.has(c)) continue;                  // already placed earlier
  while (st.length && st[st.length - 1] > c && last[st[st.length - 1]] > i)
    inside.delete(st.pop());                    // it comes again later
  st.push(c); inside.add(c);
}
console.log(st.join(''));
