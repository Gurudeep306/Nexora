const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]), a = data[1], b = data[2];
const pi = new Int32Array(n);
for (let i = 1; i < n; i++) {
  let j = pi[i - 1];
  while (j > 0 && b[i] !== b[j]) j = pi[j - 1];
  if (b[i] === b[j]) j++;
  pi[i] = j;
}
let ans = -1;
for (let i = 0, j = 0; i < 2 * n - 1; i++) {   // text = a + a
  const ch = a[i % n];
  while (j > 0 && ch !== b[j]) j = pi[j - 1];
  if (ch === b[j]) j++;
  if (j === n) { ans = i - n + 1; break; }
}
console.log(String(ans));
