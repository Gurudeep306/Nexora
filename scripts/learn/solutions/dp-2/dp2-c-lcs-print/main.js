const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = a.length, m = b.length, W = m + 1;
const S = new Int16Array((n + 1) * W);                 // S[i * W + j]: LCS of a[i..], b[j..]
for (let i = n - 1; i >= 0; i--)
  for (let j = m - 1; j >= 0; j--)
    S[i * W + j] = a[i] === b[j] ? S[(i + 1) * W + j + 1] + 1
                                 : Math.max(S[(i + 1) * W + j], S[i * W + j + 1]);
function nexts(x) {
  const nx = [new Array(26).fill(-1)];
  for (let i = x.length - 1; i >= 0; i--) {
    const row = nx[0].slice();
    row[x.charCodeAt(i) - 97] = i;
    nx.unshift(row);
  }
  return nx;
}
const na = nexts(a), nb = nexts(b);
let i = 0, j = 0, need = S[0];
let out = '';
while (need > 0)
  for (let c = 0; c < 26; c++) {
    const p = na[i][c], q = nb[j][c];
    if (p >= 0 && q >= 0 && S[(p + 1) * W + q + 1] === need - 1) {   // c can come next
      out += String.fromCharCode(97 + c);
      i = p + 1; j = q + 1; need--;
      break;
    }
  }
console.log(out);
