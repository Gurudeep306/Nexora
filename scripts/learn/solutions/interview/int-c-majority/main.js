const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let cand = 0, count = 0;
for (let i = 1; i <= n; i++) {
  if (count === 0) cand = data[i]; // nothing left: this vote takes over
  count += data[i] === cand ? 1 : -1; // a vote against cancels one for
}
let votes = 0;
for (let i = 1; i <= n; i++) if (data[i] === cand) votes++; // check the only possible winner
console.log(String(2 * votes > n ? cand : -1));
