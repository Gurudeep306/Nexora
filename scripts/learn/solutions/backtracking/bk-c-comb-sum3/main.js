const [k, T] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const cur = [];
const out = [];
function go(start, left) {
  if (cur.length === k) { if (left === 0) out.push(cur.join(' ')); return; }
  for (let d = start; d <= 9; d++) {
    if (d > left) break;                          // digits only grow
    cur.push(d);
    go(d + 1, left - d);
    cur.pop();
  }
}
go(1, T);
console.log(out.length ? out.length + '\n' + out.join('\n') : '0');
