const s = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/)[0];
const cnt = new Array(26).fill(0);
for (const ch of s) cnt[ch.charCodeAt(0) - 97]++;
const f = cnt.filter((x) => x > 0).sort((a, b) => b - a);   // largest counts first
const used = new Set();
let dels = 0;
for (let x of f) {
  while (x > 0 && used.has(x)) { x--; dels++; }              // slide down to a free count
  if (x > 0) used.add(x);
}
console.log(String(dels));
