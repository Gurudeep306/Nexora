const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n).sort((x, y) => x - y);
const used = new Array(n).fill(false);
const cur = [];
const out = [];
function go() {
  if (cur.length === n) { out.push(cur.join(' ')); return; }
  for (let i = 0; i < n; i++) {
    if (used[i]) continue;
    used[i] = true; cur.push(a[i]);               // choose
    go();                                         // explore
    cur.pop(); used[i] = false;                   // un-choose
  }
}
go();
console.log(out.length + '\n' + out.join('\n'));
