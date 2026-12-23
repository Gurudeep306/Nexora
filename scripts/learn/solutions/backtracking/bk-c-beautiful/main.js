const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const used = new Array(n + 1).fill(false);
function go(pos) {
  if (pos > n) return 1;
  let total = 0;
  for (let v = 1; v <= n; v++) {
    if (used[v] || (v % pos !== 0 && pos % v !== 0)) continue;   // rule checked now
    used[v] = true;
    total += go(pos + 1);
    used[v] = false;
  }
  return total;
}
console.log(go(1));
