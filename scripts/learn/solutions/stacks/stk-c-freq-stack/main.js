const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const q = Number(lines[0]);
const freq = new Map(), group = [[]];
let maxf = 0;
const out = [];
for (let i = 1; i <= q; i++) {
  const [op, x] = lines[i].trim().split(/\s+/);
  if (op === 'push') {
    const f = (freq.get(x) || 0) + 1;
    freq.set(x, f);
    if (f === group.length) group.push([]);
    group[f].push(x);
    if (f > maxf) maxf = f;
  } else if (maxf === 0) {
    out.push('EMPTY');
  } else {
    const v = group[maxf].pop();
    freq.set(v, freq.get(v) - 1);
    if (!group[maxf].length) maxf--;
    out.push(v);
  }
}
console.log(out.join('\n'));
