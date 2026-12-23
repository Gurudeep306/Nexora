const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const r = data[0], c = data[1], h = data.slice(2, 2 + r * c);
// A binary min-heap of (key, node) pairs; keys are distances.
const hk = [], hv = [];
function hpush(k, v) {
  let i = hk.length;
  hk.push(k); hv.push(v);
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (hk[p] <= k) break;
    hk[i] = hk[p]; hv[i] = hv[p];
    i = p;
  }
  hk[i] = k; hv[i] = v;
}
function hpop() { // returns [key, node]
  const top = [hk[0], hv[0]];
  const lk = hk.pop(), lv = hv.pop();
  const n = hk.length;
  if (n > 0) {
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= n) break;
      if (c + 1 < n && hk[c + 1] < hk[c]) c++;
      if (hk[c] >= lk) break;
      hk[i] = hk[c]; hv[i] = hv[c];
      i = c;
    }
    hk[i] = lk; hv[i] = lv;
  }
  return top;
}
const e = new Array(r * c).fill(Infinity);
e[0] = 0;
hpush(0, 0);
const dy = [1, -1, 0, 0], dx = [0, 0, 1, -1];
while (hk.length) {
  const [cur, i] = hpop();
  if (cur > e[i]) continue;
  const y = Math.floor(i / c), x = i % c;
  for (let k = 0; k < 4; k++) {
    const ny = y + dy[k], nx = x + dx[k];
    if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
    const j = ny * c + nx, cand = Math.max(cur, Math.abs(h[j] - h[i])); // a route costs its largest step
    if (cand < e[j]) { e[j] = cand; hpush(cand, j); }
  }
}
console.log(e[r * c - 1]);
