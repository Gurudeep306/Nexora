const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const m = [];
for (let r = 0; r < n; r++) m.push(data.slice(1 + r * n, 1 + (r + 1) * n));
for (let r = 0; r < n; r++)
  for (let c = r + 1; c < n; c++) [m[r][c], m[c][r]] = [m[c][r], m[r][c]]; // transpose
for (const row of m) row.reverse(); // then mirror each row
console.log(m.map((row) => row.join(' ')).join('\n'));
