const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
let cap = BigInt(v[1]);
const b = [];
for (let i = 0; i < n; i++) b.push([v[2 + 2 * i], v[3 + 2 * i]]);   // [count, units]
b.sort((x, y) => y[1] - x[1]);                    // most units per box first
let total = 0n;
for (const [c, u] of b) {
  if (cap === 0n) break;
  const take = BigInt(c) < cap ? BigInt(c) : cap;
  total += take * BigInt(u);                      // up to 10^18: needs BigInt
  cap -= take;
}
console.log(total.toString());
