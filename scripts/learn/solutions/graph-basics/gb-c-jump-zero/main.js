const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0];
const a = t.slice(1, 1 + n);
const s = t[1 + n];
const seen = new Uint8Array(n);
const q = new Int32Array(n);
let head = 0, tail = 0, ans = 'NO';
seen[s] = 1;
q[tail++] = s;
while (head < tail) {
  const i = q[head++];
  if (a[i] === 0) { ans = 'YES'; break; }
  for (const j of [i - a[i], i + a[i]]) { // the only two moves from i
    if (j >= 0 && j < n && !seen[j]) { seen[j] = 1; q[tail++] = j; }
  }
}
console.log(ans);
