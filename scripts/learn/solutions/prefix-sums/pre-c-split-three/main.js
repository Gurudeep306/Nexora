const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const P = [0];
for (let i = 0; i < n; i++) P.push(P[i] + data[1 + i]);
const total = P[n];
let ways = 0;
if (total % 3 === 0) {
  const t = total / 3;
  let firsts = 0;
  for (let j = 2; j < n; j++) {
    if (P[j - 1] === t) firsts++;
    if (P[j] === 2 * t) ways += firsts;
  }
}
console.log(String(ways));
