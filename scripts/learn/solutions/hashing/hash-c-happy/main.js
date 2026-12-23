const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const next = (x) => { let s = 0; for (; x > 0; x = Math.floor(x / 10)) s += (x % 10) ** 2; return s; };
const out = [];
for (let i = 1; i <= data[0]; i++) {
  let x = data[i];
  const seen = new Set();
  while (x !== 1 && !seen.has(x)) { seen.add(x); x = next(x); }
  out.push(x === 1 ? 'HAPPY' : 'SAD');
}
console.log(out.join('\n'));
