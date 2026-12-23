const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
class PeekingIterator {
  constructor(it) { this.it = it; this.fill(); }
  fill() { const r = this.it.next(); this.has = !r.done; this.cached = r.value; }   // one value ahead
  hasNext() { return this.has; }
  peek() { return this.cached; }
  next() { const r = this.cached; this.fill(); return r; }
}
const n = Number(t[0]);
const pk = new PeekingIterator(t.slice(1, 1 + n)[Symbol.iterator]());
const q = Number(t[1 + n]);
const out = [];
for (let i = 0; i < q; i++) {
  const op = t[2 + n + i];
  if (op === 'hasNext') out.push(String(pk.hasNext()));
  else if (!pk.hasNext()) out.push('NONE');
  else out.push(op === 'peek' ? pk.peek() : pk.next());
}
console.log(out.join('\n'));
