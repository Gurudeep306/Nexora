const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const iv = [];
for (let i = 0; i < n; i++) iv.push([v[1 + 2 * i], v[2 + 2 * i]]);
iv.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
let [cs, ce] = iv[0];
let total = 0;            // at most 10^9: safe in a double
for (let i = 1; i < n; i++) {
  const [s, e] = iv[i];
  if (s <= ce) ce = Math.max(ce, e);
  else { total += ce - cs; cs = s; ce = e; }
}
total += ce - cs;
console.log(String(total));
