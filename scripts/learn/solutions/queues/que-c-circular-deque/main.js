const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const [k, q] = lines[0].trim().split(/\s+/).map(Number);
const a = new Array(k);
let head = 0, size = 0;
const out = [];
for (let i = 1; i <= q; i++) {
  const p = lines[i].trim().split(/\s+/);
  const op = p[0];
  if (op.startsWith('push')) {
    if (size === k) { out.push('FULL'); continue; }
    if (op === 'pushFront') { head = (head - 1 + k) % k; a[head] = p[1]; }   // step back, wrapping
    else a[(head + size) % k] = p[1];
    size++;
  } else if (size === 0) out.push('EMPTY');
  else if (op === 'popFront') { out.push(a[head]); head = (head + 1) % k; size--; }
  else if (op === 'popBack') { out.push(a[(head + size - 1) % k]); size--; }
  else if (op === 'front') out.push(a[head]);
  else out.push(a[(head + size - 1) % k]);
}
console.log(out.length ? out.join('\n') : 'NONE');
