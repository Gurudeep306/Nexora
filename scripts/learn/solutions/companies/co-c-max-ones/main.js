const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
let cur = 0, best = 0; // cur = run of 1s ending here
for (let i = 1; i <= n; i++) {
  cur = data[i] === '1' ? cur + 1 : 0;
  if (cur > best) best = cur; // update every step, not only at a 0
}
console.log(String(best));
