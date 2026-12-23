const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const job = [];
for (let i = 0; i < n; i++) job.push([v[1 + 2 * i], v[2 + 2 * i]]);   // [deadline, profit]
job.sort((x, y) => y[1] - x[1]);                                      // richest first
const par = new Int32Array(n + 1).map((_, i) => i);
const findFree = (h) => {                       // latest free hour ≤ h (0 = none)
  while (par[h] !== h) { par[h] = par[par[h]]; h = par[h]; }
  return h;
};
let total = 0;                                  // ≤ 2e14: exact in a double
for (const [d, p] of job) {
  const h = findFree(Math.min(d, n));
  if (h > 0) { total += p; par[h] = h - 1; }
}
console.log(String(total));
