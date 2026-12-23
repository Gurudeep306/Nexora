const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const seen = new Set(), out = [];
for (let i = 1; i <= n; i++) {
  const x = Number(data[i]);
  if (!seen.has(x)) { seen.add(x); out.push(x); } // the first time this value appears
}
console.log(out.join(' '));
