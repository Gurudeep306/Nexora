const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], a = v.slice(1, 1 + n);
const best = new Float64Array(n + 1);              // best[n] = 0: nothing left
for (let i = n - 1; i >= 0; i--) {
  let take = 0, b = -Infinity;
  for (let k = 1; k <= 3 && i + k <= n; k++) {
    take += a[i + k - 1];
    b = Math.max(b, take - best[i + k]);           // the opponent moves next
  }
  best[i] = b;
}
console.log(best[0] > 0 ? 'First' : best[0] < 0 ? 'Second' : 'Tie');
