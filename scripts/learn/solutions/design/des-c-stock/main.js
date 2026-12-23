const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
// binary heap with a "better" test
class Heap {
  constructor(better) { this.a = []; this.better = better; }
  top() { return this.a[0]; }
  push(x) {
    const a = this.a; a.push(x);
    let i = a.length - 1;
    while (i > 0) { const pa = (i - 1) >> 1; if (!this.better(a[i], a[pa])) break; [a[pa], a[i]] = [a[i], a[pa]]; i = pa; }
  }
  pop() {
    const a = this.a, last = a.pop();
    if (!a.length) return;
    a[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let m = i;
      if (l < a.length && this.better(a[l], a[m])) m = l;
      if (r < a.length && this.better(a[r], a[m])) m = r;
      if (m === i) break;
      [a[m], a[i]] = [a[i], a[m]]; i = m;
    }
  }
}
const q = Number(t[0]);
const price = new Map();
let latest = 0, p = 1;
const hi = new Heap((x, y) => x[0] > y[0]), lo = new Heap((x, y) => x[0] < y[0]);   // [price, time]
const out = [];
for (let i = 0; i < q; i++) {
  const op = t[p];
  if (op === 'update') {
    const time = Number(t[p + 1]), x = Number(t[p + 2]);
    p += 3;
    price.set(time, x); latest = Math.max(latest, time);
    hi.push([x, time]); lo.push([x, time]);
    continue;
  }
  p += 1;
  if (op === 'current') out.push(String(price.get(latest)));
  else {
    const h = op === 'max' ? hi : lo;
    while (price.get(h.top()[1]) !== h.top()[0]) h.pop();   // stale: drop it
    out.push(String(h.top()[0]));
  }
}
console.log(out.length ? out.join('\n') : 'NONE');
