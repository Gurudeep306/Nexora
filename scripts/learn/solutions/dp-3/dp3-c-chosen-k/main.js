const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], K = v[1];
const kids = Array.from({ length: n }, () => []);
for (let i = 1; i < n; i++) kids[v[1 + i] - 1].push(i);
const val = v.slice(n + 1, 2 * n + 1);
const order = [0];
for (let i = 0; i < order.length; i++) for (const c of kids[order[i]]) order.push(c);
const dp = new Array(n);                          // dp[u][j]: j rooms, u open, connected
for (let i = n - 1; i >= 0; i--) {
  const u = order[i];
  let cur = [-Infinity, val[u]];
  for (const c of kids[u]) {
    const dc = dp[c];
    const lim = Math.min(cur.length + dc.length - 2, K);
    const nw = new Array(lim + 1).fill(-Infinity);
    for (let a = 1; a < cur.length && a <= lim; a++) nw[a] = cur[a];   // skip the child
    for (let a = 1; a < cur.length; a++) {
      if (cur[a] === -Infinity) continue;
      for (let b = 1; b < dc.length && a + b <= lim; b++)
        if (cur[a] + dc[b] > nw[a + b]) nw[a + b] = cur[a] + dc[b];   // sums stay below 2^53
    }
    cur = nw;
    dp[c] = null;
  }
  dp[u] = cur;
}
console.log(String(dp[0][K]));
