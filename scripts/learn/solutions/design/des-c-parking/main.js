const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const cap = [Number(t[0]), Number(t[1]), Number(t[2])];
const used = [0, 0, 0];
const q = Number(t[3]);
const out = [];
for (let i = 0; i < q; i++) {
  const op = t[4 + 2 * i], k = Number(t[5 + 2 * i]) - 1;
  let r;
  if (op === 'park') { r = used[k] < cap[k]; if (r) used[k]++; }
  else { r = used[k] > 0; if (r) used[k]--; }
  out.push(r ? 'true' : 'false');
}
console.log(out.join('\n'));
