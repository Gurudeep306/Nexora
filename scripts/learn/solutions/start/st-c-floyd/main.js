const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
const out = [];
let k = 1;                           // never reset: rows continue the count
for (let i = 1; i <= n; i++) {
  const row = [];
  for (let j = 1; j <= i; j++) row.push(k++);
  out.push(row.join(' '));
}
console.log(out.join('\n'));
