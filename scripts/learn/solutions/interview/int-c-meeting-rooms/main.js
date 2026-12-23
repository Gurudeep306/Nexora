const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const ev = new Float64Array(2 * n);
for (let i = 0; i < n; i++) {
  ev[2 * i] = data[1 + 2 * i] * 2 + 1; // start: odd, so at equal times it sorts after an end
  ev[2 * i + 1] = data[2 + 2 * i] * 2; // end: even
}
ev.sort();
let cur = 0, best = 0;
for (const x of ev) { cur += x % 2 === 1 ? 1 : -1; best = Math.max(best, cur); }
console.log(String(best));
