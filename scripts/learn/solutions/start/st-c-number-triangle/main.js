const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
const out = [];
for (let i = 1; i <= n; i++) {
  const row = [];
  for (let j = 1; j <= i; j++) row.push(j);
  out.push(row.join(' '));
}
console.log(out.join('\n'));
