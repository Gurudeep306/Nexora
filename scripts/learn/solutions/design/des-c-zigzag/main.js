const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
let p = 0;
const k = Number(t[p++]);
const L = [];
for (let i = 0; i < k; i++) { const m = Number(t[p++]); L.push(t.slice(p, p + m)); p += m; }
const q = [];                                    // (list, position); head index instead of shift()
let head = 0;
for (let i = 0; i < k; i++) if (L[i].length) q.push([i, 0]);
const out = [];
while (head < q.length) {
  const [i, j] = q[head++];
  out.push(L[i][j]);
  if (j + 1 < L[i].length) q.push([i, j + 1]);   // back of the line
}
console.log(out.length ? out.join(' ') : 'EMPTY');
