const s = require('fs').readFileSync(0, 'utf8').trim();
const st = [];
for (const part of s.split('/')) {
  if (part === '..') { if (st.length) st.pop(); }
  else if (part && part !== '.') st.push(part);
}
console.log('/' + st.join('/'));
