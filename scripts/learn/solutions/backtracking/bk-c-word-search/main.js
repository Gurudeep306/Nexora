const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(data[0]), C = Number(data[1]);
const g = data.slice(2, 2 + R);
const w = data[2 + R];
const used = Array.from({ length: R }, () => new Array(C).fill(false));
function dfs(r, c, k) {
  if (r < 0 || c < 0 || r >= R || c >= C || used[r][c] || g[r][c] !== w[k]) return false;
  if (k + 1 === w.length) return true;
  used[r][c] = true;                                          // choose
  const ok = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) ||
             dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);    // explore
  used[r][c] = false;                                         // un-choose
  return ok;
}
const have = {}, need = {};
for (const ch of g.join('')) have[ch] = (have[ch] || 0) + 1;
for (const ch of w) need[ch] = (need[ch] || 0) + 1;
let found = Object.keys(need).every((ch) => need[ch] <= (have[ch] || 0));   // quick reject
if (found) {
  found = false;
  for (let r = 0; r < R && !found; r++) for (let c = 0; c < C && !found; c++) found = dfs(r, c, 0);
}
console.log(found ? 'YES' : 'NO');
