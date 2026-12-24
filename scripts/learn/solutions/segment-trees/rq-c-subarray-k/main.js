const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), k = num();
const seen = new Map([[0, 1]]);                   // prefix sum -> how many times so far
let p = 0, ans = 0;
for (let i = 0; i < n; i++) {
    p += num();
    ans += seen.get(p - k) || 0;                  // count first,
    seen.set(p, (seen.get(p) || 0) + 1);          // then add this prefix
}
console.log(String(ans));
