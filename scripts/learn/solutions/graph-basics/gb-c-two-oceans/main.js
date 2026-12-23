const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const R = t[0], C = t[1];
const h = t.slice(2, 2 + R * C); // cell (r, c) at index r * C + c

function climb(starts) { // every cell reachable from the coast by stepping to equal or higher neighbours
  const ok = new Uint8Array(R * C);
  const stack = [];
  for (const i of starts) if (!ok[i]) { ok[i] = 1; stack.push(i); }
  while (stack.length) {
    const u = stack.pop();
    const r = Math.floor(u / C), c = u % C;
    const nbrs = [];
    if (r > 0) nbrs.push(u - C);
    if (r < R - 1) nbrs.push(u + C);
    if (c > 0) nbrs.push(u - 1);
    if (c < C - 1) nbrs.push(u + 1);
    for (const v of nbrs) if (!ok[v] && h[v] >= h[u]) { ok[v] = 1; stack.push(v); }
  }
  return ok;
}

const westStarts = [], eastStarts = [];
for (let c = 0; c < C; c++) { westStarts.push(c); eastStarts.push((R - 1) * C + c); }
for (let r = 0; r < R; r++) { westStarts.push(r * C); eastStarts.push(r * C + C - 1); }
const west = climb(westStarts), east = climb(eastStarts);
let count = 0;
for (let i = 0; i < R * C; i++) if (west[i] && east[i]) count++;
console.log(count);
