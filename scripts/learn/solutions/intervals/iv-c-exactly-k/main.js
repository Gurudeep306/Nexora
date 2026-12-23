const t = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(t[0]);
const k = Number(t[1 + 2 * n]);
const ev = new Map();
for (let i = 0; i < n; i++) {
  const s = BigInt(t[1 + 2 * i]), e = BigInt(t[2 + 2 * i]) + 1n;
  ev.set(s, (ev.get(s) || 0) + 1);
  ev.set(e, (ev.get(e) || 0) - 1);
}
const xs = [...ev.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
let run = 0, total = 0n;
for (let i = 0; i + 1 < xs.length; i++) {
  run += ev.get(xs[i]);
  if (run === k) total += xs[i + 1] - xs[i];
}
console.log(total.toString());
