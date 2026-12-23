const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const q = Number(t[0]);
const cnt = new Map();
let p = 1;
const out = [];
// rank: more frequent first, then alphabetical
const rank = (a, b) => (b[1] - a[1]) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
for (let i = 0; i < q; i++) {
  if (t[p] === 'add') { cnt.set(t[p + 1], (cnt.get(t[p + 1]) || 0) + 1); p += 2; continue; }
  const k = Number(t[p + 1]);
  p += 2;
  // keep the best k in a small sorted array (k <= 10): insert, then drop the worst
  const best = [];
  for (const e of cnt) {
    if (best.length === k && rank(e, best[k - 1]) >= 0) continue;
    let j = best.length;
    best.push(e);
    while (j > 0 && rank(best[j], best[j - 1]) < 0) { [best[j], best[j - 1]] = [best[j - 1], best[j]]; j--; }
    if (best.length > k) best.pop();
  }
  out.push(best.length ? best.map((e) => e[0]).join(' ') : '-');
}
console.log(out.length ? out.join('\n') : 'NONE');
