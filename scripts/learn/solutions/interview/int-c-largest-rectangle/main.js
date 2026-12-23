const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const h = data.slice(1, 1 + n); h.push(0); // a sentinel that pops everything
const sj = new Int32Array(n + 1), sy = new Float64Array(n + 1);
let top = 0, best = 0; // areas stay below 2^53
for (let i = 0; i <= n; i++) {
  let start = i;
  while (top > 0 && sy[top - 1] >= h[i]) {
    top--;
    best = Math.max(best, sy[top] * (i - sj[top])); // widest rectangle of that height
    start = sj[top]; // the new bar reaches back this far
  }
  sj[top] = start; sy[top] = h[i]; top++;
}
console.log(String(best));
