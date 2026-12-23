const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const m = Number(data[0]), q = Number(data[1]);
const EMPTY = -1, TOMB = -2;
const t = new Array(m).fill(EMPTY);
function search(k) {
  let p = k % m, tomb = -1;
  for (let probes = 1; probes <= m; probes++, p = (p + 1) % m) {
    if (t[p] === EMPTY) return [-1, tomb, p, probes];
    if (t[p] === k) return [p, tomb, -1, probes];
    if (t[p] === TOMB && tomb < 0) tomb = p;
  }
  return [-1, tomb, -1, m];
}
const out = [];
for (let i = 0; i < q; i++) {
  const op = data[2 + 2 * i], k = Number(data[3 + 2 * i]);
  const [at, tomb, stop, probes] = search(k);
  if (op === 'I') { if (at < 0) t[tomb >= 0 ? tomb : stop] = k; }
  else if (op === 'D') { if (at >= 0) t[at] = TOMB; }
  else out.push((at >= 0 ? 'FOUND ' : 'ABSENT ') + probes);
}
console.log(out.join('\n'));
