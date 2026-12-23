const [n, k] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const cells = n * n;
const taken = Array.from({ length: n + 2 }, () => new Array(n + 2).fill(false));   // empty border
function safe(r, c) {
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (taken[r + dr][c + dc]) return false;
  return true;
}
function go(idx, left) {
  if (left === 0) return 1;
  let total = 0;
  for (let i = idx; cells - i >= left; i++) {   // enough cells must remain
    const r = Math.floor(i / n) + 1, c = (i % n) + 1;
    if (!safe(r, c)) continue;
    taken[r][c] = true;
    total += go(i + 1, left - 1);
    taken[r][c] = false;
  }
  return total;
}
console.log(go(0, k));
