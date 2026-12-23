const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const q = Number(t[0]);
const cnt = new Map();                       // number -> copies
const out = [];
for (let j = 0; j < q; j++) {
  const op = t[1 + 2 * j], x = Number(t[2 + 2 * j]);
  if (op === 'add') { cnt.set(x, (cnt.get(x) || 0) + 1); continue; }
  let ok = false;
  for (const [a, c] of cnt) {
    const b = x - a;
    if (cnt.has(b) && (b !== a || c > 1)) { ok = true; break; }
  }
  out.push(ok ? 'true' : 'false');
}
console.log(out.length ? out.join('\n') : 'NONE');
