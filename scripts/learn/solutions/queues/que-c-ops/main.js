const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const q = parseInt(lines[0], 10);
const a = new Array(q);
let head = 0, tail = 0;            // the queue is a[head .. tail-1]; never use shift()
const out = [];
for (let i = 1; i <= q; i++) {
  const p = lines[i].trim().split(/\s+/);
  if (p[0] === 'enqueue') a[tail++] = p[1];
  else if (p[0] === 'dequeue') out.push(head === tail ? 'EMPTY' : a[head++]);
  else if (p[0] === 'front') out.push(head === tail ? 'EMPTY' : a[head]);
  else out.push(String(tail - head));
}
console.log(out.join('\n'));
