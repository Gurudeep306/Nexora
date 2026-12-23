const s = require('fs').readFileSync(0, 'utf8').trim();
const want = { ')': '(', ']': '[', '}': '{' };
const st = []; // openers still waiting for their partner
let ok = true;
for (const c of s) {
  if (c === '(' || c === '[' || c === '{') st.push(c);
  else if (!st.length || st.pop() !== want[c]) { ok = false; break; }
}
console.log(ok && st.length === 0 ? 'YES' : 'NO');
