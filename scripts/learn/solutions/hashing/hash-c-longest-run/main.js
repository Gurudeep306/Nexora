const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const S = new Set(data.slice(1, 1 + n));
let best = 0;
for (const x of S) {
  if (S.has(x - 1)) continue;
  let len = 1;
  while (S.has(x + len)) len++;
  if (len > best) best = len;
}
console.log(best);
