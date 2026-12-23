const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = data[0], p = data[1];
const n = t.length, m = p.length;
const pi = new Int32Array(m);
for (let i = 1; i < m; i++) {
  let j = pi[i - 1];
  while (j > 0 && p[i] !== p[j]) j = pi[j - 1];
  if (p[i] === p[j]) j++;
  pi[i] = j;
}
const out = [];
for (let i = 0, j = 0; i < n; i++) {
  while (j > 0 && t[i] !== p[j]) j = pi[j - 1];
  if (t[i] === p[j]) j++;
  if (j === m) {          // a full match ends at i
    out.push(i - m + 1);
    j = pi[j - 1];        // overlapping matches
  }
}
process.stdout.write(out.length + '\n' + out.join(' ') + '\n');
