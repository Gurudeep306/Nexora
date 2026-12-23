const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], m = data[1];
const cnt = new Array(m).fill(0);
for (let i = 0; i < n; i++) {
  const k = data[2 + i];
  cnt[((k % m) + m) % m]++;          // JS % keeps the sign of k
}
console.log(cnt.join(' '));
