const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0];
// A deque in an array of 2n cells, growing outwards from the middle.
const d = new Array(2 * n + 1);
let front = n, back = n;                 // the deque is d[front .. back-1]
for (let i = 1; i <= n; i++) {
  const x = data[i];
  if (back > front && x < d[front]) d[--front] = x;   // a smaller start: front
  else d[back++] = x;
}
console.log(d.slice(front, back).join(' '));
