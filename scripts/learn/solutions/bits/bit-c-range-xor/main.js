const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]);
const pre = new Int32Array(n + 1);
for (let i = 1; i <= n; i++) pre[i] = pre[i - 1] ^ Number(data[p++]);
const q = Number(data[p++]);
const out = [];
for (let k = 0; k < q; k++) {
  const l = Number(data[p++]), r = Number(data[p++]);
  out.push(pre[r] ^ pre[l - 1]);
}
console.log(out.join('\n'));
