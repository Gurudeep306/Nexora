const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

const n = Number(data[pos++]);
const a = [];
for (let j = 0; j < n; j++) a.push(Number(data[pos++]));
const out = [];
let i = 0;

function build(low, high) {
    if (i === n || a[i] <= low || a[i] >= high) return;
    const k = a[i++];
    build(low, k);
    build(k, high);
    out.push(k);
}

build(-Infinity, Infinity);
console.log(out.join(' '));
