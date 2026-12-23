const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const idx = Array.from({ length: n }, (_, i) => i);
idx.sort((x, y) => v[1 + x] - v[1 + y] || x - y);
console.log(idx.map((i) => i + 1).join(' '));
