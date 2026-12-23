const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const q = Number(lines[0]);
const val = [], mn = [];
const out = [];
for (let i = 1; i <= q; i++) {
  const [op, xs] = lines[i].trim().split(/\s+/);
  if (op === 'push') {
    const x = Number(xs);
    mn.push(val.length ? Math.min(x, mn[mn.length - 1]) : x);
    val.push(x);
  } else if (op === 'pop') {
    if (!val.length) out.push('EMPTY'); else { val.pop(); mn.pop(); }
  } else if (op === 'top') {
    out.push(val.length ? String(val[val.length - 1]) : 'EMPTY');
  } else {
    out.push(val.length ? String(mn[mn.length - 1]) : 'EMPTY');
  }
}
console.log(out.length ? out.join('\n') : 'NONE');
