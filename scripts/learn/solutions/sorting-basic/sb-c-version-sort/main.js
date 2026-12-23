const lines = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(lines[0]);
const vs = lines.slice(1, 1 + n).map((s) => ({ s, p: s.split('.').map(Number) }));
vs.sort((a, b) => {
  for (let k = 0; k < Math.min(a.p.length, b.p.length); k++) if (a.p[k] !== b.p[k]) return a.p[k] - b.p[k];
  return a.p.length - b.p.length;
});
console.log(vs.map((v) => v.s).join('\n'));
