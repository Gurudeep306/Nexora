const s = require('fs').readFileSync(0, 'utf8').trim().split('');

function rev(i, j) {
  if (i >= j) return;               // 0 or 1 letters left
  [s[i], s[j]] = [s[j], s[i]];
  rev(i + 1, j - 1);                // the middle
}

rev(0, s.length - 1);
console.log(s.join(''));
