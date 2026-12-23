const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next()), m = Number(next());
const out = [];
for (let i = 0; i < n; i++) {
  let s = 0;                         // at most 3e11 < 2^53: exact
  for (let j = 0; j < m; j++) s += Number(next());
  out.push(String(s));
}
console.log(out.join('\n'));
