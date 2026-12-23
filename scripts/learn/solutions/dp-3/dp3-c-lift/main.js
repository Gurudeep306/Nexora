const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], X = data[1];
const w = data.slice(2, 2 + n);
const FULL = 1 << n;
const trips = new Int32Array(FULL), load = new Float64Array(FULL);   // loads stay below 2^53
trips[0] = 1;
for (let S = 1; S < FULL; S++) {
  trips[S] = n + 1; load[S] = 0;
  for (let i = 0; i < n; i++) {
    if (!(S >> i & 1)) continue;
    const P = S ^ (1 << i);
    let r, l;
    if (load[P] + w[i] <= X) { r = trips[P]; l = load[P] + w[i]; }
    else { r = trips[P] + 1; l = w[i]; }
    if (r < trips[S] || (r === trips[S] && l < load[S])) { trips[S] = r; load[S] = l; }
  }
}
console.log(trips[FULL - 1]);
