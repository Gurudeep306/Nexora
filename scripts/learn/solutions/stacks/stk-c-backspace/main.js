const [a, b] = require('fs').readFileSync(0, 'utf8').split('\n');

function typed(s) {
  const st = [];
  for (const c of s) {
    if (c === '#') { if (st.length) st.pop(); }
    else if (c >= 'a' && c <= 'z') st.push(c);
  }
  return st.join('');
}

console.log(typed(a) === typed(b) ? 'YES' : 'NO');
