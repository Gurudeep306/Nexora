const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const q = Number(t[0]);
const hits = [];
let head = 0;                                   // the queue is hits[head..]
const out = [];
for (let j = 0; j < q; j++) {
  const op = t[1 + 2 * j], time = Number(t[2 + 2 * j]);
  if (op === 'hit') { hits.push(time); continue; }
  while (head < hits.length && hits[head] <= time - 300) head++;   // too old, forever
  out.push(String(hits.length - head));
}
console.log(out.length ? out.join('\n') : 'NONE');
