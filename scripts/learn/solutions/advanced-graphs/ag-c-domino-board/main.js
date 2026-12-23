// Kuhn's matching: give each left node a partner, moving earlier partners
// along an augmenting path when they have another choice.
function maxMatching(nl, nr, eu, ev) {
  const start = new Int32Array(nl + 1), to = new Int32Array(eu.length);
  for (const a of eu) start[a + 1]++;
  for (let u = 0; u < nl; u++) start[u + 1] += start[u];
  const pos = start.slice(0, nl);
  for (let i = 0; i < eu.length; i++) to[pos[eu[i]]++] = ev[i];
  const owner = new Int32Array(nr).fill(-1), seenAt = new Int32Array(nr);
  let stamp = 0;
  const tryKuhn = (u) => {
    for (let j = start[u]; j < start[u + 1]; j++) {
      const v = to[j];
      if (seenAt[v] === stamp) continue;
      seenAt[v] = stamp;
      if (owner[v] === -1 || tryKuhn(owner[v])) { owner[v] = u; return true; }
    }
    return false;
  };
  let res = 0;
  for (let u = 0; u < nl; u++) {
    stamp++;
    if (tryKuhn(u)) res++;
  }
  return res;
}

const tok = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(tok[0]), m = Number(tok[1]);
const g = tok.slice(2, 2 + n);
const eu = [], ev = [];
for (let r = 0; r < n; r++)
  for (let c = 0; c < m; c++) {
    if (g[r][c] !== '.' || (r + c) % 2) continue;   // black squares on the left
    for (const [rr, cc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
      if (rr >= 0 && rr < n && cc >= 0 && cc < m && g[rr][cc] === '.') {
        eu.push(r * m + c);
        ev.push(rr * m + cc);
      }
  }
console.log(maxMatching(n * m, n * m, eu, ev));
