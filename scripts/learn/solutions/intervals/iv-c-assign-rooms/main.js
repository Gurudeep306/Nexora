const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const S = new Array(n), E = new Array(n);
for (let i = 0; i < n; i++) { S[i] = v[1 + 2 * i]; E[i] = v[2 + 2 * i]; }

// A binary min-heap of [key1, key2] pairs, compared by key1 then key2.
class Heap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  top() { return this.a[0]; }
  less(x, y) { return x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]); }
  push(x) {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && this.less(a[l], a[m])) m = l;
        if (r < a.length && this.less(a[r], a[m])) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}

const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => S[a] - S[b] || a - b);
const busy = new Heap(), free = new Heap();
const room = new Array(n);
let count = 0;
for (const i of order) {
  while (busy.size && busy.top()[0] <= S[i]) free.push([busy.pop()[1], 0]);
  const r = free.size ? free.pop()[0] : ++count;
  room[i] = r;
  busy.push([E[i], r]);
}
console.log(count + '\n' + room.join(' '));
