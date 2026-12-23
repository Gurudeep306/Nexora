const w = require('fs').readFileSync(0, 'utf8').trim();
const n = w.length, W = 2 * n + 1;
const first = new Map([[n * W + n, -1]]);       // keys stay below 2^53
let a = 0, b = 0, c = 0, best = 0;
for (let j = 0; j < n; j++) {
  const ch = w[j];
  if (ch === 'a') a++; else if (ch === 'b') b++; else c++;
  const key = (a - b + n) * W + (b - c + n);
  const f = first.get(key);
  if (f === undefined) first.set(key, j);
  else if (j - f > best) best = j - f;
}
console.log(String(best));
