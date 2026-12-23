const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const n = Number(lines[0]);
const r = [];
for (let i = 1; i <= n; i++) {
  const [name, m] = lines[i].trim().split(/\s+/);
  r.push([name, Number(m)]);
}
r.sort((x, y) => y[1] - x[1]);                         // stable since ES2019
console.log(r.map((p) => `${p[0]} ${p[1]}`).join('\n'));
