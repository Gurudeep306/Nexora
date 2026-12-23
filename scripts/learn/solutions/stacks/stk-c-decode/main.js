const s = require('fs').readFileSync(0, 'utf8').trim();
const counts = [], saved = [];
let cur = [], k = 0;
for (const c of s) {
  if (c >= '0' && c <= '9') k = k * 10 + Number(c);
  else if (c === '[') { counts.push(k); saved.push(cur); cur = []; k = 0; }
  else if (c === ']') {
    const inner = cur.join('').repeat(counts.pop());
    cur = saved.pop();
    cur.push(inner);
  } else cur.push(c);
}
console.log(cur.join(''));
