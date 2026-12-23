const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const q = Number(t[0]);
const score = new Map();
let p = 1;
const out = [];
for (let i = 0; i < q; i++) {
  const op = t[p];
  if (op === 'add') { const pl = t[p + 1]; score.set(pl, (score.get(pl) || 0) + Number(t[p + 2])); p += 3; }
  else if (op === 'reset') { score.delete(t[p + 1]); p += 2; }
  else {
    const k = Number(t[p + 1]);
    p += 2;
    // sort descending and add the first k (fine for the limits; a size-k heap scales better)
    const s = [...score.values()].sort((a, b) => b - a);
    let sum = 0;
    for (let j = 0; j < Math.min(k, s.length); j++) sum += s[j];
    out.push(String(sum));
  }
}
console.log(out.length ? out.join('\n') : 'NONE');
