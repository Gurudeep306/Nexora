let n = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];
while (n > 0) {
  n -= 1;
  out.push(String.fromCharCode(65 + (n % 26)));
  n = Math.floor(n / 26);
}
console.log(out.reverse().join(''));
