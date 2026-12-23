const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = +data[0], k = +data[1];
// A queue as an array with a moving head (never shift()).
const q = new Array(2 * n);
let head = 0, tail = 0;
for (let i = 0; i < n; i++) q[tail++] = data[2 + i];
const st = [];
for (let i = 0; i < k; i++) st.push(q[head++]);          // 1. first k onto the stack
while (st.length) q[tail++] = st.pop();                  // 2. back into the queue, reversed
for (let i = 0; i < n - k; i++) q[tail++] = q[head++];   // 3. the rest goes behind them
console.log(q.slice(head, tail).join(' '));
