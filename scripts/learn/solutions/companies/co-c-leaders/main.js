const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const lead = [];
let best = -Infinity; // maximum of everything to the right
for (let i = n; i >= 1; i--) if (data[i] > best) { lead.push(data[i]); best = data[i]; }
console.log(lead.reverse().join(' ')); // back to original order
