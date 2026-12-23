const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const a = BigInt(next()), b = BigInt(next()), c = BigInt(next());   // exact beyond 2^53
let best = a;
if (b > best) best = b;
if (c > best) best = c;
console.log(best.toString());
