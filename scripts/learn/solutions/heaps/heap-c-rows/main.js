const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const a = data.slice(pos, pos + n);
const out = [];
for (let start = 0, w = 1; start < n; start += w, w *= 2)   // row widths 1, 2, 4, …
    out.push(a.slice(start, start + w).join(' '));
console.log(out.join('\n'));
