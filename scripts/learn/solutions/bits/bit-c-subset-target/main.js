const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]), S = Number(data[p++]);
const a = [];
for (let i = 0; i < n; i++) a.push(Number(data[p++]));
const sum = new Float64Array(1 << n);
let cnt = S === 0 ? 1 : 0;                      // the empty subset
for (let mask = 1; mask < (1 << n); mask++) {
  const low = 31 - Math.clz32(mask & -mask);    // index of the lowest set bit
  sum[mask] = sum[mask & (mask - 1)] + a[low];
  if (sum[mask] === S) cnt++;
}
console.log(cnt);
