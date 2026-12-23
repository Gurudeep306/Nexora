const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, q] = data;
// A queue of (process, time left) as two arrays with a moving head.
const id = [], left = [];
let head = 0;
for (let i = 0; i < n; i++) { id.push(i); left.push(data[2 + i]); }
const finish = new Array(n);
let t = 0;
while (head < id.length) {
  const i = id[head], l = left[head];
  head++;
  const run = Math.min(q, l);
  t += run;
  if (l > run) { id.push(i); left.push(l - run); }   // not done: back of the line
  else finish[i] = t;
}
console.log(finish.join(' '));
