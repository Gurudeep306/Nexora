const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = a.length;
const pos = Array.from({ length: 26 }, () => []);
for (let i = 0; i < n; i++) pos[b.charCodeAt(i) - 97].push(i);
const used = new Array(26).fill(0);
const p = new Array(n);
for (let i = 0; i < n; i++) {
  const c = a.charCodeAt(i) - 97;
  p[i] = pos[c][used[c]++];
}
let inv = 0;
for (let i = 0; i < n; i++)
  for (let j = i + 1; j < n; j++)
    if (p[i] > p[j]) inv++;
console.log(String(inv));
