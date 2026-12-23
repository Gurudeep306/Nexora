const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next()), k = Number(next());
const seen = new Map();
let count = 0;                            // at most ~2e10 < 2^53: exact
for (let i = 0; i < n; i++) {
  const x = Number(next());
  count += seen.get(k - x) ?? 0;          // partners seen before x
  seen.set(x, (seen.get(x) ?? 0) + 1);    // add x only after counting
}
console.log(String(count));
