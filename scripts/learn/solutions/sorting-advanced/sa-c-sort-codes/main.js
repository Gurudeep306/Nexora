const parts = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(parts[0]);
const a = parts.slice(2, 2 + n);
a.sort();   // default sort compares strings by UTF-16 code units: ASCII order here
console.log(a.join('\n'));
