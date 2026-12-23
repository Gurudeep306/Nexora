const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const p = [];
for (let i = 0; i < n; i++) p.push([v[1 + 2 * i], v[2 + 2 * i]]);
p.sort((a, b) => (a[0] !== b[0] ? b[0] - a[0] : a[1] - b[1]));   // tallest first
const q = [];
for (const x of p) q.splice(x[1], 0, x);        // k taller people are in front
console.log(q.map((x) => x[0] + ' ' + x[1]).join('\n'));
