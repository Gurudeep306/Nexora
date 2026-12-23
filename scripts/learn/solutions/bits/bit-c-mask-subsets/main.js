const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]);
const out = [];
for (let mask = 1; mask < (1 << n); mask++) {
  const items = [];
  for (let i = 0; i < n; i++) if ((mask >> i) & 1) items.push(i + 1);
  out.push(items.join(' '));
}
console.log(out.join('\n'));
