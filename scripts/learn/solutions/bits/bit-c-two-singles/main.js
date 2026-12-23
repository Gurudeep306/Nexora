const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]);
const a = new Array(n);
let x = 0;
for (let i = 0; i < n; i++) { a[i] = Number(data[p++]); x ^= a[i]; }   // x = p ^ q
const low = x & -x;                                                    // a bit where they differ
let s = 0, r = 0;
for (const v of a) { if (v & low) s ^= v; else r ^= v; }
console.log(Math.min(s, r) + ' ' + Math.max(s, r));
