// Prints "<fact>\t<result>" for every fact in compare-data.ts that a run can show.
const out = (k, ...v) => console.log(k + '\t' + v.join(' '))
const say = (k, v) => out(k, String(v))
const stops = (k, f) => { try { say(k, f()) } catch { out(k, 'stops with an error') } }
const lines = require('fs').readFileSync(0, 'utf8').split('\n')
let n
n = Number(lines[0]);
say('readnum', n)
process.stdout.write('print\t')
console.log("Hi");
{
  let x = 5;
  say('make', x)
  x = 6;
  say('change', x)
  x = "six";
  say('retype', x)
}
say('divide', 7 / 2)
say('remainder', -7 % 3)
{
  let x = 2147483647
  say('overflow', x + 1)
  const s = 'नमस्ते'
  say('length', s.length)
  const a = 'ab', b = 'cd'
  say('join', a + b)
  say('textplus', "1" + 2)
}
{
  const x = 3.14159
  say('decimals', x.toFixed(2))
  const a = true, b = false
  say('and', a && b)
}
{
  const x = 0
  if (x) say('zero', 'counts as true')
  else say('zero', 'counts as false')
  const a = ['h', 'i'].join(''), b = ['h', 'i'].join('')
  say('sametext', a === b)
}
const ok = true
{
  const x = 2
  if (x > 5) say('chain', 'first')
  else if (x > 1) say('chain', 'second')
  say('pick', ok ? 1 : 0)
  let ran = 0
  switch (1) {
    case 1:
      ran++
    case 2:
      ran++
  }
  say('fall', ran === 2 ? 'runs both cases' : 'runs one case')
}
{
  let r = []
  for (let i = 0; i < 3; i++) r.push(i)
  out('count', ...r)
  r = []
  let x = 2
  while (x > 0) r.push(x--)
  out('while', ...r)
  r = []
  const a = [5, 6]
  for (const v in a) r.push(v)
  out('walk', ...r)
}
function add(a, b) { return a + b }
say('define', add(2, 3))
function hi(n = 1) { return n }
say('default', hi())
function two(a, b) { return [a, b]; }
out('two', ...two(1, 2))
stops('after', () => {
  if (ok) { let y = 1; }
  return y
})
{
  let x = 1
  if (ok) { let x = 2; }
  say('shadow', x)
}
{
  let a = [1, 2], b
  b = a;
  b[0] = 9
  say('alias', a[0] === 9 ? 'yes, it is one list' : 'no, b is a copy')
  const change = (n) => { n = 9; }
  const m = 1
  change(m)
  say('param', m)
}
function fact(n) { return n === 0 ? 1 : n * fact(n - 1) }
say('self', fact(5))
function depth(n) { return n === 0 ? 0 : 1 + depth(n - 1) }
stops('deep', () => depth(5000))
{
  const f = x => x + 1
  say('anon', f(2))
  const fs = []
  for (let i = 0; i < 3; i++) fs.push(() => i)
  out('remember', ...fs.map((g) => g()))
}
{
  let a = [1, 2]
  a.push(3);
  out('add', ...a)
  say('negative', a[-1])
  const i = 9
  say('past', a[i])
  let s = 'hello'
  say('slice', s.slice(1, 3))
  s[0] = "J";
  say('setchar', s)
}
{
  const m = new Map()
  m.set("a", 1);
  say('put', m.get('a'))
  say('missing', m.get("z"))
}
{
  let a = [1, 2, 3]
  out('double', ...a.map(x => x * 2))
  a = [10, 9, 1]
  a.sort();
  out('sort', ...a)
}
