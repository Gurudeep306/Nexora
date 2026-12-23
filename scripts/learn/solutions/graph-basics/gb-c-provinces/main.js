const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(t[0]);
const rows = t.slice(1, 1 + n);
const seen = new Uint8Array(n);
let count = 0;
for (let s = 0; s < n; s++) {
  if (seen[s]) continue;
  count++;
  seen[s] = 1;
  const stack = [s];
  while (stack.length) {
    const u = stack.pop();
    const row = rows[u];
    for (let v = 0; v < n; v++) { // neighbours of u = the 1s in row u
      if (row[v] === '1' && !seen[v]) { seen[v] = 1; stack.push(v); }
    }
  }
}
console.log(count);
