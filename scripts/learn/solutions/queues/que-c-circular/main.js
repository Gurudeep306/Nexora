const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const [k, q] = lines[0].trim().split(/\s+/).map(Number);
const a = new Array(k);
let head = 0, size = 0;
const out = [];
for (let i = 1; i <= q; i++) {
  const p = lines[i].trim().split(/\s+/);
  if (p[0] === 'enqueue') {
    if (size === k) out.push('FULL');
    else a[(head + size++) % k] = p[1];        // next free cell, wrapping round
  } else if (size === 0) out.push('EMPTY');
  else if (p[0] === 'dequeue') {
    out.push(a[head]);
    head = (head + 1) % k;
    size--;
  } else if (p[0] === 'front') out.push(a[head]);
  else out.push(a[(head + size - 1) % k]);
}
console.log(out.length ? out.join('\n') : 'NONE');
