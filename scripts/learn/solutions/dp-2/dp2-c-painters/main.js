const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const pre = [0];
for (let i = 0; i < n; i++) pre.push(pre[i] + v[2 + i]);
let best = pre.slice();                              // one painter does everything
for (let p = 2; p <= k; p++) {
  const nb = new Array(n + 1).fill(0);
  for (let j = 1; j <= n; j++) {
    let m = best[j];                                 // the last painter paints nothing
    for (let i = j - 1; i >= 0; i--) {
      const block = pre[j] - pre[i];                 // last painter: boards i+1..j
      if (block >= m) break;                         // blocks only grow from here
      m = Math.min(m, Math.max(best[i], block));
    }
    nb[j] = m;
  }
  best = nb;
}
console.log(best[n]);
