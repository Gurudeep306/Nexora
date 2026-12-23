const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]);
const a = new Int32Array(n);
for (let i = 0; i < n; i++) a[i] = Number(data[p++]);
let total = 0;                    // at most ~8e10, exact in a double
for (let b = 0; b < 31; b++) {
  let c = 0;
  for (let i = 0; i < n; i++) c += (a[i] >> b) & 1;
  total += c * (n - c);           // pairs that differ at bit b
}
console.log(String(total));
