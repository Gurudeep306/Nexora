const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], T = v[1];
const a = v.slice(2, 2 + n).sort((x, y) => x - y);
const cur = [];
const out = [];
function go(start, left) {
  if (left === 0) { out.push(cur.join(' ')); return; }
  for (let i = start; i < n; i++) {
    if (a[i] > left) break;                       // sorted: the rest are bigger
    if (i > start && a[i] === a[i - 1]) continue; // same value at this level
    cur.push(a[i]);
    go(i + 1, left - a[i]);                       // each position once
    cur.pop();
  }
}
go(0, T);
console.log(out.length ? out.length + '\n' + out.join('\n') : '0');
