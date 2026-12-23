const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], T = v[1];
const c = v.slice(2, 2 + n).sort((x, y) => x - y);
const cur = [];
const out = [];
function go(start, left) {
  if (left === 0) { out.push(cur.join(' ')); return; }
  for (let i = start; i < n; i++) {
    if (c[i] > left) break;                       // sorted: all later ones too big
    cur.push(c[i]);
    go(i, left - c[i]);                           // i again: reuse allowed
    cur.pop();
  }
}
go(0, T);
console.log(out.length ? out.length + '\n' + out.join('\n') : '0');
