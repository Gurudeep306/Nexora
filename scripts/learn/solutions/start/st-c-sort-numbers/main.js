const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
const a = [];
for (let i = 0; i < n; i++) a.push(Number(next()));
a.sort((x, y) => x - y);             // numbers, not text
console.log(a.join(' '));
