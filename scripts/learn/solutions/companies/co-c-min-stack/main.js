const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const q = Number(lines[0]);
const mins = []; // mins[i] = min of the bottom i+1 values
const out = [];
for (let i = 1; i <= q; i++) {
  const p = lines[i].trim().split(/\s+/);
  if (p[0] === 'push') {
    const x = Number(p[1]);
    mins.push(mins.length === 0 ? x : Math.min(x, mins[mins.length - 1]));
  } else if (p[0] === 'pop') mins.pop();
  else out.push(mins[mins.length - 1]); // the minimum stored with the top
}
console.log(out.join('\n'));
