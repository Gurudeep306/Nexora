// A queue on a circular buffer: enqueue at the back, dequeue at the front.
class Queue {
  constructor(cap) { this.a = new Array(cap); this.cap = cap; this.head = 0; this.size = 0; }
  enqueue(x) { this.a[(this.head + this.size++) % this.cap] = x; }
  dequeue() { const x = this.a[this.head]; this.head = (this.head + 1) % this.cap; this.size--; return x; }
  front() { return this.a[this.head]; }
}

const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const q = parseInt(lines[0], 10);
const qu = new Queue(4096);
const out = [];
for (let i = 1; i <= q; i++) {
  const p = lines[i].trim().split(/\s+/);
  if (p[0] === 'push') {
    qu.enqueue(p[1]);
    for (let r = 1; r < qu.size; r++) qu.enqueue(qu.dequeue());   // rotate the older values behind x
  } else if (p[0] === 'size') out.push(String(qu.size));
  else if (qu.size === 0) out.push('EMPTY');
  else out.push(p[0] === 'pop' ? qu.dequeue() : qu.front());
}
console.log(out.join('\n'));
