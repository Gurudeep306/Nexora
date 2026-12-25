import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'js',
  starter: prog`
const numbers = require("fs").readFileSync(0, "utf8").trim().split("\n").map(Number);
const secret = numbers[0];
const guess = numbers[1];
console.log(guess);
`,
  idioms: {
    answer: 'One chain: `if`, `else if`, `else`. The last case needs no question.',
    again: 'Call the boolean `found`, and `while (!found)` reads like a sentence.',
    seven: 'A small choice inside a line: `used === 1 ? "try" : "tries"`.',
    close: '`"*".repeat(n)` draws the bar, so no second loop is needed.',
    parking: '`Math.min(price, 100)` stops the price in one word.',
    board: '`console.log` always ends the line, so build the row as a text first.',
  },
  tasks: {
    parking: {
      starter: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");
const cars = Number(lines[0]);
const hours = lines[1].split(" ").map(Number);
console.log(cars, hours);
`,
    },
    board: {
      starter: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
console.log(n);
`,
    },
  },
  questions: {
    points: { code: 'const age = {=age};\nlet points = 0;\nif (age >= 12) points += 1;\nif (age < 12 || age > 60) points += 10;\nif (!(age < 18)) points += 100;\nconsole.log(points);' },
    triangle: { code: 'let count = 0;\nfor (let r = 1; r <= {=n}; r++) {\n  for (let c = 1; c <= r; c++) {\n    count++;\n  }\n}\nconsole.log(count);' },
    chain: { code: 'const n = {=n};\nif (n >= {=a}) {\n  console.log("{=x}");\n} else if (n >= {=b}) {\n  console.log("{=y}");\n} else {\n  console.log("{=z}");\n}' },
    sum: { code: 'let total = 0;\nfor (let i = 1; i < {=n}; i++) {\n  total += i;\n}\nconsole.log(total);', line: 2, fix: 'for (let i = 1; i <= {=n}; i++) {', why: 'With `<` the loop ends before {=n} is added. `<=` includes it.' },
    guard: {
      code: 'const x = 0;\nif (x {=cmp} 0 {=op} 10 / x > 2) {\n  console.log("yes");\n} else {\n  console.log("no");\n}',
      prints: ['no\n', 'yes\n'],
      forms: [{ with: { cmp: '!==', op: '&&' } }, { with: { cmp: '===', op: '||' } }],
    },
    halves: { code: 'let n = {=n};\nlet rounds = 0;\nwhile (n > 1) {\n  n = Math.trunc(n / 2);\n  rounds++;\n}\nconsole.log(rounds, n);' },
    stairs: { code: 'for (let r = 1; r <= {=n}; r++) {\n  let row = "";\n  for (let c = 1; c <= {=n}; c++) {\n    row += "*";\n  }\n  console.log(row);\n}', line: 3, fix: '  for (let c = 1; c <= r; c++) {', why: 'Every row gets {=n} stars. The inner loop has to end at the number of the row.' },
    'two-ifs': { code: 'let n = {=n};\nif (n % 3 === 0) n = n + 1;\nif (n % 2 === 0) n = n + 10;\nconsole.log(n);' },
    largest: { code: 'const temps = [{=a}, {=b}, {=c}];\nlet best = 0;\nfor (const t of temps) {\n  if (t > best) best = t;\n}\nconsole.log(best);', line: 2, fix: 'let best = temps[0];', why: 'All of them are below 0, so nothing ever beats the 0. Start with the first number of the list.' },
    skip: { code: 'let total = 0;\nfor (let i = 1; i <= 10; i++) {\n  if (i % 2 === 0) continue;\n  if (i > {=m}) break;\n  total += i;\n}\nconsole.log(total);' },
  },
}
export default pack
