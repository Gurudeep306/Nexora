const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const r = Number(data[0]), c = Number(data[1]);
const g = data.slice(2, 2 + r);
const MOD = 1000000007;
const memo = Array.from({ length: r }, () => new Array(c).fill(-1));

function paths(i, j) {
  if (i < 0 || j < 0 || g[i][j] === '#') return 0;
  if (i === 0 && j === 0) return 1;
  if (memo[i][j] !== -1) return memo[i][j];
  return (memo[i][j] = (paths(i - 1, j) + paths(i, j - 1)) % MOD);   // from above + from the left
}

console.log(String(paths(r - 1, c - 1)));
