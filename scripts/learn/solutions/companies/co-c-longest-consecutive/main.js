const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const st = new Set(data.slice(1, 1 + n));
let best = 0;
for (const x of st) {
  if (st.has(x - 1)) continue; // not the start of a run
  let y = x;
  while (st.has(y + 1)) y++; // walk up the run
  if (y - x + 1 > best) best = y - x + 1;
}
console.log(String(best));
