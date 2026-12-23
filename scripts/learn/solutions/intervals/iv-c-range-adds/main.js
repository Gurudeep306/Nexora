const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const ev = new Map();
for (let i = 0; i < n; i++) {
  const l = v[1 + 3 * i], r = v[2 + 3 * i], w = v[3 + 3 * i];
  ev.set(l, (ev.get(l) || 0) + w);
  ev.set(r + 1, (ev.get(r + 1) || 0) - w);
}
const xs = Float64Array.from(ev.keys()).sort();
const pref = new Float64Array(xs.length);
let run = 0;               // at most 2·10^14: exact in a double
for (let i = 0; i < xs.length; i++) { run += ev.get(xs[i]); pref[i] = run; }
const p = 1 + 3 * n, q = v[p];
const out = new Array(q);
for (let t = 0; t < q; t++) {
  const x = v[p + 1 + t];
  let lo = 0, hi = xs.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (xs[mid] <= x) lo = mid + 1; else hi = mid; }
  out[t] = lo > 0 ? pref[lo - 1] : 0;
}
console.log(out.join('\n'));
