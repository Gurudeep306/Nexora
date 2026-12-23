const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const k = data[0];
const parent = [0, 1, 2, 3, 4, 5, 6];
const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
const cnt = new Array(7).fill(0);
for (let i = 0; i < k; i++) {
  const a = data[1 + 2 * i], b = data[2 + 2 * i];
  cnt[a]++; cnt[b]++;
  parent[find(a)] = find(b);
}
let odd = 0, root = -1, joined = true;
for (let x = 0; x < 7; x++) {
  if (!cnt[x]) continue;
  odd += cnt[x] % 2;
  if (root === -1) root = find(x);
  else if (find(x) !== root) joined = false;
}
console.log(joined && odd <= 2 ? 'YES' : 'NO');
