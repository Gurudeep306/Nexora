const t = require('fs').readFileSync(0, 'utf8').trim();
const out = [];
for (let i = 0; i < t.length; ) {
  const ch = t[i++];
  let k = 0;
  while (i < t.length && t[i] >= '0' && t[i] <= '9') k = k * 10 + (t.charCodeAt(i++) - 48); // all the digits
  out.push(ch.repeat(k));
}
console.log(out.join(''));
