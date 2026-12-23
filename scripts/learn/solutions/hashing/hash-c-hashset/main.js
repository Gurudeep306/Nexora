const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const M = 1 << 17;
const buckets = Array.from({ length: M }, () => []);
const q = Number(data[0]);
const out = [];
for (let i = 0; i < q; i++) {
  const op = data[1 + 2 * i], x = Number(data[2 + 2 * i]);
  const chain = buckets[x % M];
  const at = chain.indexOf(x);
  if (op === 'add') { if (at < 0) chain.push(x); }
  else if (op === 'remove') { if (at >= 0) { chain[at] = chain[chain.length - 1]; chain.pop(); } }
  else out.push(at >= 0 ? 'true' : 'false');
}
console.log(out.join('\n'));
