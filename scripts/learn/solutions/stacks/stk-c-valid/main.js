const s = require('fs').readFileSync(0, 'utf8').trim();
const PAIR = { ')': '(', ']': '[', '}': '{' };

function balanced(s) {
  const st = [];
  for (const c of s) {
    if (c === '(' || c === '[' || c === '{') st.push(c);
    else if (!st.length || st.pop() !== PAIR[c]) return false;
  }
  return st.length === 0;
}

console.log(balanced(s) ? 'YES' : 'NO');
