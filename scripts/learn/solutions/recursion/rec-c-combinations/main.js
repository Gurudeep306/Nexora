const [n, k] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const out = [];
const cur = [];

function go(start) {
  if (cur.length === k) { out.push(cur.join(' ')); return; }
  for (let x = start; x <= n && n - x + 1 >= k - cur.length; x++) {
    cur.push(x);
    go(x + 1);
    cur.pop();
  }
}

go(1);
console.log(out.join('\n'));
