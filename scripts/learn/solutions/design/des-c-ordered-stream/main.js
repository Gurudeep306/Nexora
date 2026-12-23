const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(t[0]), k = Number(t[1]);
const vals = new Array(n + 2).fill(null);
let ptr = 1;
const out = [];
for (let i = 0; i < k; i++) {
  vals[Number(t[2 + 2 * i])] = t[3 + 2 * i];
  const chunk = [];
  while (ptr <= n && vals[ptr] !== null) chunk.push(vals[ptr++]);   // release the run that is ready
  out.push(chunk.length ? chunk.join(' ') : '-');
}
console.log(out.join('\n'));
