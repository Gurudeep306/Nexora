const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], k = v[1];
const t = v.slice(2, 2 + n).sort((x, y) => y - x);   // biggest first
let best = t.reduce((x, y) => x + y, 0) + 1;         // just above one worker doing everything
const load = new Array(k).fill(0);
function go(i) {
  if (i === n) { best = Math.max(...load); return; }
  const seen = new Set();
  for (let j = 0; j < k; j++) {
    if (load[j] + t[i] >= best || seen.has(load[j])) continue;   // bound; equal loads interchangeable
    seen.add(load[j]);
    load[j] += t[i];
    go(i + 1);
    load[j] -= t[i];
  }
}
go(0);
console.log(best);
