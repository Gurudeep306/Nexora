const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0];
const keys = [];
let p = 1;
for (let i = 0; i < n; i++) {
  const k = t[p];
  keys.push(t.slice(p + 1, p + 1 + k)); // key v in room u: arrow u -> v
  p += 1 + k;
}
const opened = new Uint8Array(n);
opened[0] = 1;
let count = 1;
const stack = [0];
while (stack.length) {
  const u = stack.pop();
  for (const v of keys[u]) if (!opened[v]) { opened[v] = 1; count++; stack.push(v); }
}
console.log(count === n ? 'YES' : 'NO');
