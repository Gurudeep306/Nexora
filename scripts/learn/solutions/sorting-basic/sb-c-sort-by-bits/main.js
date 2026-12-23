const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const bits = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };   // x < 2^30 fits 32-bit ops
const keyed = a.map((x) => [bits(x), x]);
keyed.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
console.log(keyed.map((p) => p[1]).join(' '));
