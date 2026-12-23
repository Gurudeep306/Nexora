const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
let best = Number(next()), pos = 1;
for (let i = 2; i <= n; i++) {
  const x = Number(next());
  if (x > best) { best = x; pos = i; }   // strictly larger: ties keep the first
}
console.log(String(pos));
