const t = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(t[0]);
const S = [], E = [];
for (let i = 0; i < n; i++) { S.push(BigInt(t[1 + 2 * i])); E.push(BigInt(t[2 + 2 * i])); }
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
S.sort(cmp);
E.sort(cmp);
let cnt = 0, best = 0, j = 0, at = S[0];
for (const x of S) {
  while (E[j] < x) { j++; cnt--; }
  if (++cnt > best) { best = cnt; at = x; }
}
console.log(best + ' ' + at.toString());
