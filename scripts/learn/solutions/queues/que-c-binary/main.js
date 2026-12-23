const n = parseInt(require('fs').readFileSync(0, 'utf8'), 10);
const q = ['1'];
let head = 0;                           // the queue is q[head ..]
const out = [];
for (let i = 0; i < n; i++) {
  const x = q[head++];
  out.push(x);
  q.push(x + '0', x + '1');             // its two children wait at the back
}
console.log(out.join(' '));
