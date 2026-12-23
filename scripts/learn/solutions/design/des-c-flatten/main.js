const s = require('fs').readFileSync(0, 'utf8').trim();
const root = JSON.parse(s);                     // the input is valid JSON
// the iterator: a stack of [list, index]
const st = [[root, 0]];
function hasNext() {
  while (st.length) {
    const top = st[st.length - 1];
    const [lst, i] = top;
    if (i === lst.length) st.pop();
    else if (Array.isArray(lst[i])) { top[1]++; st.push([lst[i], 0]); }   // go down
    else return true;
  }
  return false;
}
const out = [];
while (hasNext()) {
  const top = st[st.length - 1];
  out.push(top[0][top[1]++]);
}
console.log(out.length ? out.join(' ') : 'EMPTY');
