const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
let best = Number(next());            // the first card
for (let i = 1; i < n; i++) {
  const x = Number(next());
  if (x > best) best = x;             // keep the taller one
}
console.log(String(best));
