const tok = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const s = tok[0], q = Number(tok[1]), n = s.length;
const C = Array.from({ length: 26 }, () => new Int32Array(n + 1));
for (let i = 0; i < n; i++) {
  const ch = s.charCodeAt(i) - 97;
  for (let c = 0; c < 26; c++) C[c][i + 1] = C[c][i];
  C[ch][i + 1]++;
}
const out = [];
for (let k = 0, p = 2; k < q; k++, p += 3) {
  const l = Number(tok[p]), r = Number(tok[p + 1]), c = tok[p + 2].charCodeAt(0) - 97;
  out.push(C[c][r + 1] - C[c][l]);
}
console.log(out.join('\n'));
