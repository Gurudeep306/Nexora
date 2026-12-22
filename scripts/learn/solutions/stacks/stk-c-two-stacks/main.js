const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const [n, q] = lines[0].trim().split(/\s+/).map(Number);
const a = new Array(n);
let t1 = -1, t2 = n;            // stack 1 grows right, stack 2 grows left
const out = [];
for (let i = 1; i <= q; i++) {
  const [op, ks, x] = lines[i].trim().split(/\s+/);
  const k = Number(ks);
  if (op === 'push') {
    if (t1 + 1 === t2) out.push('FULL');
    else if (k === 1) a[++t1] = x;
    else a[--t2] = x;
  } else if (k === 1) {
    out.push(t1 < 0 ? 'EMPTY' : a[t1--]);
  } else {
    out.push(t2 >= n ? 'EMPTY' : a[t2++]);
  }
}
console.log(out.length ? out.join('\n') : 'NONE');
