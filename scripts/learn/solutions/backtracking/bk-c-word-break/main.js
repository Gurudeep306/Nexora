const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const s = data[0], m = Number(data[1]);
const words = new Set(data.slice(2, 2 + m));
const n = s.length;
const can = new Array(n + 1).fill(false);
can[n] = true;
for (let i = n - 1; i >= 0; i--)
  for (let j = i + 1; j <= n && !can[i]; j++)
    if (can[j] && words.has(s.slice(i, j))) can[i] = true;
const res = [];
const parts = [];
function go(i) {
  if (i === n) { res.push(parts.join(' ')); return; }
  for (let j = i + 1; j <= n; j++) {
    if (!can[j] || !words.has(s.slice(i, j))) continue;   // only steps that can finish
    parts.push(s.slice(i, j));
    go(j);
    parts.pop();
  }
}
go(0);
res.sort();
console.log(res.length ? res.length + '\n' + res.join('\n') : '0');
