const [n, k] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const kids = Array.from({ length: n }, (_, i) => i + 1);
let p = 0;                               // index of the front of the queue
const order = [];
while (kids.length > 1) {
  p = (p + k - 1) % kids.length;         // k-1 passes move the front k-1 places
  order.push(kids.splice(p, 1)[0]);      // the next child is now at p
  if (p === kids.length) p = 0;
}
console.log(order.join(' '));
console.log(kids[0]);
