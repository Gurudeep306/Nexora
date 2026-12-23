const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const q = parseInt(lines[0], 10);
const st = [];
const out = [];
for (let i = 1; i <= q; i++) {
  const [op, x] = lines[i].trim().split(/\s+/);
  if (op === 'push') st.push(x);                  // keep the text: no parsing needed
  else if (op === 'pop') out.push(st.length ? st.pop() : 'EMPTY');
  else if (op === 'top') out.push(st.length ? st[st.length - 1] : 'EMPTY');
  else out.push(String(st.length));
}
console.log(out.join('\n'));
