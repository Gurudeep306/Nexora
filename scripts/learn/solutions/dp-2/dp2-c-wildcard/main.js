const [p, t] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const m = t.length;
let prev = new Uint8Array(m + 1), cur = new Uint8Array(m + 1);
prev[0] = 1;                                             // empty matches empty
for (const c of p) {
  cur[0] = prev[0] && c === '*' ? 1 : 0;
  for (let j = 1; j <= m; j++) {
    if (c === '*') cur[j] = prev[j] || cur[j - 1];       // empty run, or eat t[j]
    else cur[j] = (c === '?' || c === t[j - 1]) && prev[j - 1] ? 1 : 0;
  }
  [prev, cur] = [cur, prev];
}
console.log(prev[m] ? 'YES' : 'NO');
