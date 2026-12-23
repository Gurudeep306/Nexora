const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const seen = new Float64Array(k);
seen[0] = 1; // the empty prefix
let p = 0, ans = 0;
for (let i = 2; i < 2 + n; i++) {
  p = (((p + data[i]) % k) + k) % k; // keep the remainder in [0, k)
  ans += seen[p]; // earlier prefixes with the same remainder
  seen[p]++;
}
console.log(String(ans));
