const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const cnt = new Map();
const ff = new Array(n + 2).fill(0);
let best = 0, maxf = 0;
for (let L = 1; L <= n; L++) {
  const x = data[L];
  let c = cnt.get(x) ?? 0;
  ff[c]--;
  c++;
  cnt.set(x, c);
  ff[c]++;
  if (c > maxf) maxf = c;
  if (maxf === 1 || ff[maxf] * maxf + 1 === L
      || (ff[maxf] === 1 && ff[maxf - 1] * (maxf - 1) + maxf === L)) best = L;
}
console.log(best);
