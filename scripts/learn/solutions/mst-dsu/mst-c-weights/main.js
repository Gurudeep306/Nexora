const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = +t[0], q = +t[1];
const p = new Int32Array(n + 1).map((_, i) => i);
const off = new Float64Array(n + 1); // weight[v] − weight[parent] (− weight[root] after find)
function find(a) {
  let r = a, acc = 0;
  while (p[r] !== r) { acc += off[r]; r = p[r]; }
  while (p[a] !== a) {
    const nxt = p[a], old = off[a];
    off[a] = acc; p[a] = r;
    acc -= old;
    a = nxt;
  }
  return r;
}
const out = [];
let i = 2;
for (let k = 0; k < q; k++) {
  if (t[i] === '!') {
    const a = +t[i + 1], b = +t[i + 2], w = +t[i + 3];
    i += 4;
    const ra = find(a), rb = find(b);
    if (ra !== rb) { p[rb] = ra; off[rb] = off[a] + w - off[b]; } // weight[b] − weight[a] = w
  } else {
    const a = +t[i + 1], b = +t[i + 2];
    i += 3;
    out.push(find(a) === find(b) ? String(off[b] - off[a]) : 'UNKNOWN');
  }
}
console.log(out.join('\n'));
