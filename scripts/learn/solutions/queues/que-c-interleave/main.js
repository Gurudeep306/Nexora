const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = +data[0];
// Queues as arrays with a moving head (never shift()).
const q = new Array(2 * n);
let head = 0, tail = 0;
for (let i = 0; i < n; i++) q[tail++] = data[1 + i];
const first = [];
let fh = 0;
for (let i = 0; i < n / 2; i++) first.push(q[head++]);   // first half waits apart
for (let i = 0; i < n / 2; i++) {
  q[tail++] = first[fh++];                               // a_i to the back
  q[tail++] = q[head++];                                 // then b_i to the back
}
console.log(q.slice(head, tail).join(' '));
