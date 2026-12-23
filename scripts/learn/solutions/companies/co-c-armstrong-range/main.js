const [a, b] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const armstrong = (n) => {
  const t = String(n), k = t.length;
  let sum = 0;
  for (const ch of t) sum += Number(ch) ** k;
  return sum === n;
};
const found = [];
for (let x = a; x <= b; x++) if (armstrong(x)) found.push(x);
console.log(found.length ? found.join(' ') : '-1');
