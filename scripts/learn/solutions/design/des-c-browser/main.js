const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const hist = [t[0]];
const q = Number(t[1]);
let p = 2, cur = 0, last = 0;
const out = [];
for (let i = 0; i < q; i++, p += 2) {
  const op = t[p];
  if (op === 'visit') {
    hist[++cur] = t[p + 1];
    last = cur;                       // forward history is gone
  } else {
    const k = Number(t[p + 1]);
    cur = op === 'back' ? Math.max(0, cur - k) : Math.min(last, cur + k);
    out.push(hist[cur]);
  }
}
console.log(out.length ? out.join('\n') : 'NONE');
