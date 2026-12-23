const s = require('fs').readFileSync(0, 'utf8').trim();
let d = 0;
for (const c of s) d += c.charCodeAt(0) - 48;    // the one big digit sum
while (d >= 10) {                                // the tail call, as a loop
  let t = 0;
  for (; d > 0; d = Math.floor(d / 10)) t += d % 10;
  d = t;
}
console.log(String(d));
