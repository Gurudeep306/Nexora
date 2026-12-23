// weights add up to at most 10^11, below 2^53: plain numbers are exact
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], W = v[1];
let total = 0;
for (let i = 0; i < n; i++) total += v[3 + 2 * i];
const least = new Float64Array(total + 1).fill(Infinity);   // lightest set worth exactly x
least[0] = 0;
for (let i = 0; i < n; i++) {
  const w = v[2 + 2 * i], val = v[3 + 2 * i];
  for (let x = total; x >= val; x--)
    if (least[x - val] + w < least[x]) least[x] = least[x - val] + w;
}
let ans = 0;
for (let x = total; x >= 0; x--) if (least[x] <= W) { ans = x; break; }
console.log(ans);
