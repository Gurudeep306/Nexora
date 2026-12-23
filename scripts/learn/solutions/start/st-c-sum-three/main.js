const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
// JavaScript numbers are exact up to 2^53, far above 3e9.
const a = Number(next()), b = Number(next()), c = Number(next());
console.log(String(a + b + c));
