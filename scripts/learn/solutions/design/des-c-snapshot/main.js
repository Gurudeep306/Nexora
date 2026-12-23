const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(t[0]), q = Number(t[1]);
const ids = Array.from({ length: n }, () => [-1]);     // per cell: snapshot ids of its changes
const vals = Array.from({ length: n }, () => ['0']);   // and the values
let snap = 0, p = 2;
const out = [];
for (let j = 0; j < q; j++) {
  const op = t[p];
  if (op === 'set') {
    const i = Number(t[p + 1]), v = t[p + 2];
    const L = ids[i].length;
    if (ids[i][L - 1] === snap) vals[i][L - 1] = v;     // same snapshot: overwrite
    else { ids[i].push(snap); vals[i].push(v); }
    p += 3;
  } else if (op === 'snap') {
    out.push(String(snap++));
    p += 1;
  } else {
    const i = Number(t[p + 1]), s = Number(t[p + 2]);
    let lo = 0, hi = ids[i].length;                     // first change with id > s
    while (lo < hi) { const mid = (lo + hi) >> 1; if (ids[i][mid] <= s) lo = mid + 1; else hi = mid; }
    out.push(vals[i][lo - 1]);
    p += 3;
  }
}
console.log(out.length ? out.join('\n') : 'NONE');
