const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
let R = v[1], G = v[2], B = v[3];
for (let i = 1; i < n; i++) {
  const r = v[1 + 3 * i], g = v[2 + 3 * i], b = v[3 + 3 * i];
  [R, G, B] = [r + Math.min(G, B), g + Math.min(R, B), b + Math.min(R, G)];   // a different colour before
}
console.log(Math.min(R, G, B));
