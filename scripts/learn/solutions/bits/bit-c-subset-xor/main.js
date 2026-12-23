const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]);
const a = [];
for (let i = 0; i < n; i++) a.push(Number(data[p++]));
const x = new Int32Array(1 << n);
let best = 0;
for (let mask = 1; mask < (1 << n); mask++) {
  x[mask] = x[mask & (mask - 1)] ^ a[31 - Math.clz32(mask & -mask)];
  if (x[mask] > best) best = x[mask];
}
console.log(best);
