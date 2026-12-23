const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
let swaps = 0;
for (let i = 0; i + 1 < n; i++) {
  let m = i;
  for (let j = i + 1; j < n; j++) if (a[j] < a[m]) m = j;
  if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; swaps++; }
}
console.log(String(swaps));
