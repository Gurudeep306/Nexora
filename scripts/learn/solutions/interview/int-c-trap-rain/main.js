const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const h = data.slice(1, 1 + n);
let L = 0, R = n - 1, lm = 0, rm = 0, water = 0; // totals stay below 2^53
while (L < R) {
  if (h[L] < h[R]) { lm = Math.max(lm, h[L]); water += lm - h[L++]; } // leftMax decides
  else { rm = Math.max(rm, h[R]); water += rm - h[R--]; } // mirrored
}
console.log(String(water));
