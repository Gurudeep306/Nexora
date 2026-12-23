const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const MOD = 1000000007;
const q = Number(data[0]);
const out = [];
for (let i = 1; i <= q; i++) {
  const w = data[i];
  let h = 0;
  for (let j = 0; j < w.length; j++) h = (h * 31 + (w.charCodeAt(j) - 96)) % MOD;   // h*31 < 2^53: exact
  out.push(h);
}
console.log(out.join('\n'));
