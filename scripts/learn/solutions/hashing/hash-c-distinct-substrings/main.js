const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]), k = Number(data[1]), s = data[2];
const M1 = 1000000007, M2 = 998244353, B1 = 131, B2 = 137;
let p1 = 1, p2 = 1;
for (let i = 0; i < k; i++) { p1 = (p1 * B1) % M1; p2 = (p2 * B2) % M2; }
const seen = new Set();
let h1 = 0, h2 = 0;
for (let i = 0; i < n; i++) {
  const c = s.charCodeAt(i);
  h1 = (h1 * B1 + c) % M1;                    // h1 * 131 < 2^53: exact
  h2 = (h2 * B2 + c) % M2;
  if (i >= k) {
    const o = s.charCodeAt(i - k);
    h1 = (h1 - (o * p1) % M1 + M1) % M1;       // o * p1 < 123 * 2^30 < 2^53: exact
    h2 = (h2 - (o * p2) % M2 + M2) % M2;
  }
  if (i >= k - 1) seen.add(h1 + ',' + h2);   // h1 * 2^30 + h2 would pass 2^53 and lose digits
}
console.log(seen.size);
