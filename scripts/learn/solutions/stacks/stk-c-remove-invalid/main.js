const s = require('fs').readFileSync(0, 'utf8').trim();
const kill = new Uint8Array(s.length);
const st = [];
for (let i = 0; i < s.length; i++) {
  if (s[i] === '(') st.push(i);
  else if (s[i] === ')') {
    if (st.length) st.pop();
    else kill[i] = 1;
  }
}
for (const i of st) kill[i] = 1;
let out = '';
const parts = [];
for (let i = 0; i < s.length; i++) if (!kill[i]) parts.push(s[i]);
out = parts.join('');
console.log(out || 'EMPTY');
