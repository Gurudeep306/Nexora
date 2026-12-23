import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'js',
  starter: prog`
function energy(units) {
  return 0;
}

const lines = require("fs").readFileSync(0, "utf8").split("\n");
const units = Number(lines[0]);
console.log("Energy: " + energy(units));
`,
  idioms: {
    energy: 'With a `return` in every case, no `else` is needed.',
    total: 'The functions work things out, and the lines below them print.',
    late: 'Two lines are enough: the simplest case, and one month plus the rest.',
    offer: 'Small functions are often written as arrows: `(amount) => amount - 100`.',
    tiles: 'A short function like this fits on one line: `b === 0 ? a : tile(b, a % b)`.',
    repair: 'A function that changes a list usually hands nothing back.',
  },
  tasks: {
    tiles: { starter: prog`
const [w, h] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
console.log(w, h);
` },
    repair: { starter: prog`
const readings = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);

console.log(readings.join(" "));
` },
  },
  questions: {
    inner: { top: 'function twice(n) { return n * 2; }\nfunction more(n) { return n + 1; }', code: 'console.log({=f}({=g}({=n})));' },
    fresh: { top: 'function add(n) {\n  let total = 0;\n  total += n;\n  return total;\n}', code: 'add({=a});\nconsole.log(add({=b}));' },
    steps: { top: 'function f(n) {\n  if (n === 0) return 0;\n  return n + f(n - 2);\n}', code: 'console.log(f({=n}));' },
    lost: { top: 'function addTax(p) { return p + 18; }', code: 'let price = {=p};\naddTax(price);\nconsole.log(price);', line: 4, fix: 'price = addTax(price);', why: 'The function hands the new price back, but nobody keeps it. `price` is still {=p}.' },
    twice: { top: 'function doubleIt(n) { return n * 2; }\nfunction again(f, n) { return f(f(n)); }', code: 'console.log(again(doubleIt, {=n}));' },
    leave: { top: 'function size(n) {\n  if (n > 10) return 1;\n  if (n > 5) return 2;\n  return 3;\n}', code: 'console.log(size({=a}) + size({=b}));' },
    shared: { top: 'function fix(xs) { xs[0] = {=k}; }', code: 'const nums = [{=a}, {=b}];\nfix(nums);\nconsole.log(nums[0] + nums[1]);' },
    end: { top: 'function upTo(n) {\n  if (n === 0) return 1;\n  return n + upTo(n - 1);\n}', code: 'console.log(upTo({=n}));', line: 2, fix: '  if (n === 0) return 0;', why: 'The last call adds a 1 that belongs to nobody. The sum of no numbers is 0.' },
    'same-name': { top: 'function twice(x) { return x * 2; }', code: 'const x = {=x};\nconsole.log(twice({=a}) + x);' },
    counters: { top: 'function make() {\n  let count = 0;\n  return () => {\n    count += {=k};\n    return count;\n  };\n}', code: 'const a = make();\nconst b = make();\na();\na();\nconsole.log(a(), b());' },
  },
}
export default pack
