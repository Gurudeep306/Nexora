const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const f = [0n, 1n], c = [1n, 1n];
for (let i = 2; i <= n; i++) {
  f.push(f[i - 1] + f[i - 2]);
  c.push(1n + c[i - 1] + c[i - 2]);  // this call + both subtrees
}
console.log(`${f[n]} ${c[n]}`);
