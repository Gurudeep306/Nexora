const s = require('fs').readFileSync(0, 'utf8').trim();
const MOD = 1000000007;
const n = s.length;
let below = new Float64Array(n), cur = new Float64Array(n);  // row i + 1 and row i
for (let i = n - 1; i >= 0; i--) {
  cur.fill(0);
  cur[i] = 1;
  for (let j = i + 1; j < n; j++) {
    const inner = j - 1 >= i + 1 ? below[j - 1] : 0;
    let v = below[j] + cur[j - 1] - inner;           // avoid i, or avoid j (below 3·MOD: exact)
    if (s[i] === s[j]) v += inner + 1;               // use both ends
    cur[j] = ((v % MOD) + MOD) % MOD;
  }
  [below, cur] = [cur, below];
}
console.log(below[n - 1]);
