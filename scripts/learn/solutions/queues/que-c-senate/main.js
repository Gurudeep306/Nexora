const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
// Two queues of turn positions, as arrays with moving heads.
const r = [], d = [];
let rh = 0, dh = 0;
for (let i = 0; i < n; i++) (s[i] === 'R' ? r : d).push(i);
while (rh < r.length && dh < d.length) {
  const a = r[rh++], b = d[dh++];
  if (a < b) r.push(a + n);              // R acts first and bans b; a acts again next round
  else d.push(b + n);
}
console.log(rh < r.length ? 'Radiant' : 'Dire');
