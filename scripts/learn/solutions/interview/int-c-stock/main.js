const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let low = data[1], best = 0;
for (let i = 2; i <= n; i++) {
  const x = data[i];
  if (x < low) low = x;                 // a cheaper day to buy
  else if (x - low > best) best = x - low;   // sell today
}
console.log(String(best));
