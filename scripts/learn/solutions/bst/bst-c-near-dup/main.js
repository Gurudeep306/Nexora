const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

const n = Number(data[pos++]), k = Number(data[pos++]), t = Number(data[pos++]);
const a = [];
for (let i = 0; i < n; i++) a.push(Number(data[pos++]));
const w = t + 1; // bucket width: two values in one bucket are always close
const bucket = new Map();
let ans = 'NO';
for (let i = 0; i < n; i++) {
    const x = a[i];
    const b = Math.floor(x / w);
    if (bucket.has(b)) { ans = 'YES'; break; }
    if (bucket.has(b - 1) && Math.abs(bucket.get(b - 1) - x) <= t) { ans = 'YES'; break; }
    if (bucket.has(b + 1) && Math.abs(bucket.get(b + 1) - x) <= t) { ans = 'YES'; break; }
    bucket.set(b, x);
    if (i >= k) bucket.delete(Math.floor(a[i - k] / w));
}
console.log(ans);
