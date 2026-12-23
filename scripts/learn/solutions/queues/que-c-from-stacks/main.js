const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const q = parseInt(lines[0], 10);
const inn = [], out = [];                  // two stacks: only push, pop and the last cell
const res = [];
for (let i = 1; i <= q; i++) {
  const p = lines[i].trim().split(/\s+/);
  if (p[0] === 'enqueue') inn.push(p[1]);
  else if (p[0] === 'size') res.push(String(inn.length + out.length));
  else {
    if (out.length === 0) while (inn.length) out.push(inn.pop());   // pour only when out is empty
    if (out.length === 0) res.push('EMPTY');
    else if (p[0] === 'dequeue') res.push(out.pop());
    else res.push(out[out.length - 1]);
  }
}
console.log(res.join('\n'));
