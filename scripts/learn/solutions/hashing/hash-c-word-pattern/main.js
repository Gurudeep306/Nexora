const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const p = lines[0].trim();
const w = lines[1].trim().split(/\s+/);
let ok = p.length === w.length;
const pw = new Map(), wp = new Map();
for (let i = 0; ok && i < p.length; i++) {
  const a = pw.get(p[i]), b = wp.get(w[i]);
  if (a === undefined && b === undefined) { pw.set(p[i], w[i]); wp.set(w[i], p[i]); }
  else if (a !== w[i] || b !== p[i]) ok = false;
}
console.log(ok ? 'YES' : 'NO');
