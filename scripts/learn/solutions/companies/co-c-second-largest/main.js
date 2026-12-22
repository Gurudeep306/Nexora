const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let first = -1, second = -1; // values are >= 1, so -1 means "none"
for (let i = 1; i <= n; i++) {
  const x = data[i];
  if (x > first) { second = first; first = x; } // a new largest pushes the old one down
  else if (x < first && x > second) second = x; // strictly between the two
}
console.log(String(second));
