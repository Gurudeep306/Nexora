const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
const pal = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(false));
for (let i = n - 1; i >= 0; i--)
  for (let j = i; j < n; j++)
    pal[i][j] = s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1]);
function go(i) {
  if (i === n) return 1;
  let total = 0;
  for (let j = i; j < n; j++) if (pal[i][j]) total += go(j + 1);   // first piece, then the rest
  return total;
}
console.log(go(0));
