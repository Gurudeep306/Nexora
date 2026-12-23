const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const a = v.slice(1, 1 + v[0]).sort((x, y) => x - y);
const cur = [];
const out = [];
function go(start) {
  if (cur.length) out.push(cur.join(' '));
  for (let i = start; i < a.length; i++) {
    if (i > start && a[i] === a[i - 1]) continue;   // same value at this level
    cur.push(a[i]);
    go(i + 1);
    cur.pop();
  }
}
go(0);
console.log(out.length + '\n' + out.join('\n'));
