const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(data[0]), C = Number(data[1]);
const g = data.slice(2, 2 + R);
const w = data[2 + R];
const used = Array.from({ length: R }, () => new Array(C).fill(false));
function dfs(r, c, k) {
  if (r < 0 || c < 0 || r >= R || c >= C || used[r][c] || g[r][c] !== w[k]) return 0;
  if (k + 1 === w.length) return 1;                         // one more spelling
  used[r][c] = true;
  const total = dfs(r + 1, c, k + 1) + dfs(r - 1, c, k + 1) + dfs(r, c + 1, k + 1) + dfs(r, c - 1, k + 1);
  used[r][c] = false;
  return total;
}
let total = 0;
for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) total += dfs(r, c, 0);
console.log(total);
