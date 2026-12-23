const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const t = data[0];

function steps(n) {                    // the tail call, written as a loop
  let c = 0;
  while (n !== 1) { n = n % 2 === 0 ? n / 2 : 3 * n + 1; c++; }   // stays below 2^53
  return c;
}

const out = [];
for (let i = 1; i <= t; i++) out.push(steps(data[i]));
console.log(out.join('\n'));
