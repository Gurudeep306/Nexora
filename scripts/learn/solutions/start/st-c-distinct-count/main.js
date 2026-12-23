const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
const seen = new Set();
for (let i = 0; i < n; i++) seen.add(Number(next()));
console.log(String(seen.size));
