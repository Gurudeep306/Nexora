const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const k = Number(t[0]), w = Number(t[1]), q = Number(t[2]);
const log = new Map();                   // user -> { times, head }: allowed request times
const out = [];
for (let j = 0; j < q; j++) {
  const u = t[3 + 2 * j], time = Number(t[4 + 2 * j]);
  if (!log.has(u)) log.set(u, { times: [], head: 0 });
  const d = log.get(u);
  while (d.head < d.times.length && d.times[d.head] <= time - w) d.head++;   // out of the window
  if (d.times.length - d.head < k) { d.times.push(time); out.push('true'); }
  else out.push('false');
}
console.log(out.join('\n'));
