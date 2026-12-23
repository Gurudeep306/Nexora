const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const seen = new Array(n).fill(-1);
seen[0] = 0;
let s = 0;
for (let i = 1; i <= n; i++) {
  s = (s + data[i]) % n;
  if (seen[s] !== -1) {
    console.log(`${seen[s] + 1} ${i}`);
    break;
  }
  seen[s] = i;
}
