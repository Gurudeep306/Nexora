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

const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [nl, nr, m] = data;
const eu = [], ev = [];
for (let i = 0; i < m; i++) { eu.push(data[3 + 2 * i] - 1); ev.push(data[4 + 2 * i] - 1); }
const best = maxMatching(nl, nr, eu, ev);
console.log(best === nl ? 'YES' : 'NO');
