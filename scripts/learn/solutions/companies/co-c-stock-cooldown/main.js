const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let hold = -1e18, sold = 0, rest = 0;
for (let i = 1; i <= n; i++) {
  const x = data[i];
  const h2 = Math.max(hold, rest - x); // keep holding, or buy from rest
  const s2 = hold + x; // sell today
  const r2 = Math.max(rest, sold); // stay out, or finish the cooldown
  hold = h2; sold = s2; rest = r2; // all three from yesterday's values
}
console.log(String(Math.max(sold, rest)));
