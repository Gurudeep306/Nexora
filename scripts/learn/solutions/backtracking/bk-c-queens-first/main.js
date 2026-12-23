const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const q = new Array(n).fill(0);
const col = new Array(n).fill(false), d1 = new Array(2 * n).fill(false), d2 = new Array(2 * n).fill(false);
function go(r) {
  if (r === n) return true;
  for (let c = 0; c < n; c++) {
    if (col[c] || d1[r + c] || d2[r - c + n - 1]) continue;   // attacked
    col[c] = d1[r + c] = d2[r - c + n - 1] = true; q[r] = c;
    if (go(r + 1)) return true;                               // first board wins
    col[c] = d1[r + c] = d2[r - c + n - 1] = false;
  }
  return false;
}
console.log(go(0) ? q.map((c) => c + 1).join(' ') : '-1');
