const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
// A small binary heap; `less(a, b)` says a should sit above b.
class Heap {
  constructor(less) { this.a = []; this.less = less; }
  get size() { return this.a.length; }
  top() { return this.a[0]; }
  push(x) {
    const a = this.a; a.push(x);
    let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (!this.less(a[i], a[p])) break; [a[i], a[p]] = [a[p], a[i]]; i = p; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let b = i;
        if (l < a.length && this.less(a[l], a[b])) b = l;
        if (r < a.length && this.less(a[r], a[b])) b = r;
        if (b === i) break;
        [a[i], a[b]] = [a[b], a[i]]; i = b;
      }
    }
    return top;
  }
}
const lo = new Heap((x, y) => x > y); // lower half: max-heap
const hi = new Heap((x, y) => x < y); // upper half: min-heap
const out = [];
for (let i = 1; i <= n; i++) {
  const x = data[i];
  if (!lo.size || x <= lo.top()) lo.push(x); else hi.push(x);
  if (lo.size > hi.size + 1) hi.push(lo.pop()); // keep |lo| = |hi| or |hi| + 1
  else if (hi.size > lo.size) lo.push(hi.pop());
  out.push(lo.top()); // the lower median
}
console.log(out.join(' '));
