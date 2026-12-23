const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(v[0]);
const j = [];
for (let i = 0; i < n; i++) j.push([BigInt(v[1 + 2 * i]), BigInt(v[2 + 2 * i])]);   // [time, deadline]
j.sort((x, y) => (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0));                         // earliest deadline first
let clock = 0n, worst = 0n;
for (const [t, d] of j) {
  clock += t;
  if (clock - d > worst) worst = clock - d;
}
console.log(worst.toString());
