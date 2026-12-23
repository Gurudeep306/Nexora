const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);
let c1 = 0, c2 = 0, k1 = 0, k2 = 0;
for (const x of a) { // pass 1: two candidates
  if (k1 && x === c1) k1++;
  else if (k2 && x === c2) k2++;
  else if (!k1) { c1 = x; k1 = 1; }
  else if (!k2) { c2 = x; k2 = 1; }
  else { k1--; k2--; } // three different values cancel
}
const out = new Set();
for (const c of [c1, c2]) { // pass 2: real counts
  let cnt = 0;
  for (const x of a) if (x === c) cnt++;
  if (3 * cnt > n) out.add(c);
}
const res = [...out].sort((x, y) => x - y);
console.log(res.length ? res.join(' ') : '-1');
