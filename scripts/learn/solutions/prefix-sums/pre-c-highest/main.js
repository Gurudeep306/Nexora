const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let alt = 0, best = 0;
for (let i = 1; i <= n; i++) { alt += data[i]; if (alt > best) best = alt; }
console.log(String(best));
