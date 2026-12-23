const s = require('fs').readFileSync(0, 'utf8').split('\n')[0].replace(/\r$/, '');
let words = 0, inWord = false;
for (const c of s) {
  if (c === ' ') inWord = false;
  else if (!inWord) { words++; inWord = true; }
}
console.log(String(words));
