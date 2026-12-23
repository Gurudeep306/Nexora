const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const c = Number(t[0]), n = Number(t[1]);
const mem = new Map();                       // insertion order = order of last use
let faults = 0;
for (let i = 0; i < n; i++) {
  const p = t[2 + i];
  if (mem.has(p)) { mem.delete(p); mem.set(p, true); continue; }   // hit
  faults++;
  mem.set(p, true);
  if (mem.size > c) mem.delete(mem.keys().next().value);
}
console.log(String(faults));
