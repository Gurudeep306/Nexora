const [n, k] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const cur = [];
const out = [];
function go(start) {
  if (cur.length === k) { out.push(cur.join(' ')); return; }
  for (let x = start; x <= n - (k - cur.length) + 1; x++) {   // leave room for the rest
    cur.push(x);
    go(x + 1);
    cur.pop();
  }
}
go(1);
console.log(out.length + '\n' + out.join('\n'));
