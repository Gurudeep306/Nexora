const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const ind = new Int32Array(n + 1), out = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  out[t[2 + 2 * i]]++;
  ind[t[3 + 2 * i]]++;
}
let sources = 0, sinks = 0;
for (let x = 1; x <= n; x++) {
  if (ind[x] === 0) sources++;
  if (out[x] === 0) sinks++;
}
console.log(sources + ' ' + sinks);
