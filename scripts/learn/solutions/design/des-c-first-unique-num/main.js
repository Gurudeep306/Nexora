const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const cnt = new Map();
const uniq = new Set();                  // a Set keeps insertion order
const add = (x) => {
  const c = (cnt.get(x) || 0) + 1;
  cnt.set(x, c);
  if (c === 1) uniq.add(x);
  else if (c === 2) uniq.delete(x);
};
let p = 0;
const n = Number(t[p++]);
for (let i = 0; i < n; i++) add(t[p++]);
const q = Number(t[p++]);
const out = [];
for (let i = 0; i < q; i++) {
  if (t[p++] === 'add') add(t[p++]);
  else out.push(uniq.size ? uniq.values().next().value : '-1');
}
console.log(out.length ? out.join('\n') : 'NONE');
