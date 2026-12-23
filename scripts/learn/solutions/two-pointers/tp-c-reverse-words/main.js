const c = require('fs').readFileSync(0, 'utf8').split('\n')[0].trim().split('');
const rev = (i, j) => { while (i < j) { const t = c[i]; c[i++] = c[j]; c[j--] = t; } };
const n = c.length;
rev(0, n - 1);
for (let i = 0; i < n;) {
  let j = i;
  while (j < n && c[j] !== ' ') j++;
  rev(i, j - 1);
  i = j + 1;
}
console.log(c.join(''));
