const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, m] = data;
// A queue of (priority, job) as two arrays with a moving head.
const pr = [], job = [];
let head = 0;
const cnt = new Array(10).fill(0);
for (let i = 0; i < n; i++) { pr.push(data[2 + i]); job.push(i); cnt[data[2 + i]]++; }
let minutes = 0;
while (true) {
  const p = pr[head], i = job[head];
  head++;
  let higher = false;
  for (let x = p + 1; x <= 9; x++) if (cnt[x]) higher = true;
  if (higher) { pr.push(p); job.push(i); continue; }   // a more urgent job waits: go to the back
  minutes++;
  cnt[p]--;
  if (i === m) break;
}
console.log(minutes);
