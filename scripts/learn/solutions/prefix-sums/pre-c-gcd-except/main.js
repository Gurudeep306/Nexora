const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const gcd = (a, b) => { while (b) { [a, b] = [b, a % b]; } return a; };
const a = v.slice(1, 1 + n);
const pre = [0];
for (let i = 0; i < n; i++) pre.push(gcd(pre[i], a[i]));
const ans = new Array(n);
let suf = 0;
for (let i = n - 1; i >= 0; i--) { ans[i] = gcd(pre[i], suf); suf = gcd(suf, a[i]); }
console.log(ans.join(' '));
