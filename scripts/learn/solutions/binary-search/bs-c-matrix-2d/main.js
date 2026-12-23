const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const r = v[0], c = v[1], q = v[2];
const M = [];
for (let i = 0; i < r; i++) M.push(v.slice(3 + i * c, 3 + (i + 1) * c));
const out = [];
for (let t = 0; t < q; t++) {
  const x = v[3 + r * c + t];
  let i = 0, j = c - 1, ok = false;
  while (i < r && j >= 0) {
    if (M[i][j] === x) { ok = true; break; }
    if (M[i][j] > x) j--; else i++;
  }
  out.push(ok ? 'YES' : 'NO');
}
console.log(out.join('\n'));
