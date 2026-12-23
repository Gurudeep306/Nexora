const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const pre = new Float64Array(n + 1); // totals stay below 2^53
for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + data[1 + i];
const q = data[1 + n];
const out = [];
let p = 2 + n;
for (let k = 0; k < q; k++, p += 2) out.push(pre[data[p + 1] + 1] - pre[data[p]]); // overs l..r
console.log(out.join('\n'));
