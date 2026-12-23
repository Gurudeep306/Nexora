const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], m = v[1];
const adj = new Array(n).fill(0);
for (let e = 0; e < m; e++) {
  const a = v[2 + 2 * e] - 1, b = v[3 + 2 * e] - 1;
  adj[a] |= 1 << b; adj[b] |= 1 << a;
}
const FULL = 1 << n;
const ok = new Uint8Array(FULL);
ok[0] = 1;
for (let S = 1; S < FULL; S++) {
  const rest = S & (S - 1), i = 31 - Math.clz32(S & -S);
  ok[S] = ok[rest] && (adj[i] & rest) === rest ? 1 : 0;   // i knows everyone else in S
}
const best = new Int32Array(FULL).fill(n + 1);
best[0] = 0;
for (let S = 1; S < FULL; S++) {
  const low = S & -S, rest = S ^ low;
  for (let sub = rest; ; sub = (sub - 1) & rest) {       // the group of the lowest student
    const g = sub | low;
    if (ok[g] && best[S ^ g] + 1 < best[S]) best[S] = best[S ^ g] + 1;
    if (sub === 0) break;
  }
}
console.log(best[FULL - 1]);
