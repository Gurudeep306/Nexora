const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const q = Number(t[0]);
const store = new Map();                      // key -> { ts, vs }
let p = 1;
const out = [];
for (let j = 0; j < q; j++) {
  const op = t[p], key = t[p + 1];
  if (op === 'set') {
    if (!store.has(key)) store.set(key, { ts: [], vs: [] });
    const e = store.get(key);
    e.ts.push(Number(t[p + 3])); e.vs.push(t[p + 2]);   // stays sorted
    p += 4;
  } else {
    const time = Number(t[p + 2]);
    const e = store.get(key);
    let lo = 0, hi = e ? e.ts.length : 0;              // first index with time > t
    while (lo < hi) { const mid = (lo + hi) >> 1; if (e.ts[mid] <= time) lo = mid + 1; else hi = mid; }
    out.push(lo > 0 ? e.vs[lo - 1] : '-');
    p += 3;
  }
}
console.log(out.length ? out.join('\n') : 'NONE');
