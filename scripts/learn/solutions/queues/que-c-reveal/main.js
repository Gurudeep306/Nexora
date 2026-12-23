const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n).sort((x, y) => x - y);
// Queue of positions as an array with a moving head.
const pos = new Array(2 * n);
let head = 0, tail = 0;
for (let i = 0; i < n; i++) pos[tail++] = i;
const res = new Array(n);
for (const card of a) {
  res[pos[head++]] = card;                  // this position is revealed next
  if (head < tail) pos[tail++] = pos[head++];   // next goes to the bottom
}
console.log(res.join(' '));
