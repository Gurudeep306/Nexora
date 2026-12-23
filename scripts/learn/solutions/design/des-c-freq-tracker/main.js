const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const q = Number(t[0]);
const cnt = new Map();
const fc = new Int32Array(q + 2);        // fc[f] = numbers with exactly f copies
const out = [];
for (let i = 0; i < q; i++) {
  const op = t[1 + 2 * i], x = t[2 + 2 * i];
  if (op === 'add') {
    const c = cnt.get(x) || 0;
    fc[c]--; fc[c + 1]++;
    cnt.set(x, c + 1);
  } else if (op === 'delete') {
    const c = cnt.get(x) || 0;
    if (c === 0) continue;
    fc[c]--; fc[c - 1]++;
    cnt.set(x, c - 1);
  } else {
    const f = Number(x);
    out.push(f <= q && fc[f] > 0 ? 'true' : 'false');
  }
}
console.log(out.length ? out.join('\n') : 'NONE');
