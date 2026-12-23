const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(t[0]);
const prods = t.slice(1, 1 + n).sort();          // default sort compares code units: right for a-z
const w = t[1 + n];
const out = [];
for (let i = 1; i <= w.length; i++) {
  const pre = w.slice(0, i);
  let lo = 0, hi = n;                            // first word >= prefix
  while (lo < hi) { const mid = (lo + hi) >> 1; if (prods[mid] < pre) lo = mid + 1; else hi = mid; }
  const res = [];
  for (let k = lo; k < Math.min(n, lo + 3) && prods[k].startsWith(pre); k++) res.push(prods[k]);
  out.push(res.length ? res.join(' ') : '-');
}
console.log(out.join('\n'));
