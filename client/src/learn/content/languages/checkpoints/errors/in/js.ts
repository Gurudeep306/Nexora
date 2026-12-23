import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'js',
  starter: prog`
const fs = require("fs");
const [first, ...lines] = fs.readFileSync(0, "utf8").trim().split("\n");
const [month, count] = first.split(" ");

let good = 0;
for (let i = 1; i <= Number(count); i++) {
  const [name, text] = lines[i - 1].split(" ");
}
console.log("Good lines:", good);
`,
  idioms: {
    read: '`Number("ten")` does not fail. It gives `NaN`, and only `Number.isNaN` finds it.',
    check: '`throw new Error("…")` fails with a reason. In `catch (e)` it is `e.message`.',
    save: '`fs.writeFileSync(path, good.join("\\n") + "\\n")` writes all lines at once.',
    find: '`e.code` tells why it failed: `ENOENT` means there is no such file.',
    second: 'Sorting a set would do it too. Finding a mistake is another skill.',
    warmest: '`Number("")` is 0, so the empty lines have to go first.',
  },
  tasks: {
    second: { starter: prog`
const marks = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);

let best = 0;
let second = 0;
for (const mark of marks) {
  if (mark > best) {
    best = mark;
  } else if (mark > second) {
    second = mark;
  }
}
console.log(second);
` },
    warmest: { starter: prog`
const fs = require("fs");
fs.writeFileSync("room.txt", fs.readFileSync(0, "utf8"));

for (const line of fs.readFileSync("room.txt", "utf8").trimEnd().split("\n")) {
  console.log(line);
}
` },
  },
  questions: {
    way: { top: 'function work(n) {\n  console.log(1);\n  if (n < 0) throw new Error("below 0");\n  console.log(2);\n}', code: 'try {\n  work({=n});\n} catch {\n  console.log(3);\n}\nconsole.log(4);' },
    modes: { top: 'const fs = require("fs");', code: 'fs.writeFileSync("list.txt", "{=a}\\n");\nfs.writeFileSync("list.txt", "{=b}\\n");\nfs.appendFileSync("list.txt", "{=c}\\n");\nconsole.log(fs.readFileSync("list.txt", "utf8"));' },
    trace: { code: 'const xs = [{=a}, {=b}, {=c}, {=d}];\nlet best = xs[0];\nfor (const x of xs) {\n  if (x > best) best = x;\n  console.log(best);\n}' },
    menu: { top: 'const menu = new Map([["tea", 20], ["milk", 30]]);\n\nfunction total(items) {\n  let result = 0;\n  for (const item of items) {\n    if (!menu.has(item)) throw new Error("not on the menu");\n    result += menu.get(item);\n  }\n  return result;\n}', code: 'try {\n  console.log(total(["tea", "{=x}", "milk"]));\n} catch {\n  console.log("no bill");\n}' },
    warmer: { code: 'const xs = [{=a}, {=b}, {=c}, {=d}];\nlet warmer = 0;\nfor (let i = 1; i < xs.length; i++) {\n  if (xs[i] > xs[0]) warmer++;\n}\nconsole.log(warmer);', line: 4, fix: '  if (xs[i] > xs[i - 1]) warmer++;', why: 'Every day is compared with the first one. The day before it is at place `i - 1`.' },
    blank: { top: 'const fs = require("fs");', code: 'fs.writeFileSync("list.txt", "{=text}");\n\nlet number = 0;\nfor (const line of fs.readFileSync("list.txt", "utf8").trimEnd().split("\\n")) {\n  number++;\n  if (line === "") continue;\n  console.log(number);\n}' },
    refuse: { top: 'let balance = {=b};\n\nfunction take(n) {\n  if (n > balance) throw new Error("refused");\n  balance -= n;\n}', code: 'try {\n  take(-5);\n} catch (e) {\n  process.stdout.write(e.message + " ");\n}\nconsole.log(balance);', line: 4, fix: '  if (n <= 0 || n > balance) throw new Error("refused");', why: '−5 is not more than the balance, so it gets through. Taking −5 away even adds 5.' },
    missing: { top: 'const fs = require("fs");', code: 'fs.writeFileSync("best.txt", "70");\n\nlet best;\ntry {\n  best = Number(fs.readFileSync("{=f}", "utf8"));\n} catch {\n  best = 5;\n}\nconsole.log(best);' },
    hidden: { top: 'function toNumber(word) {\n  const n = Number(word);\n  return Number.isNaN(n) ? 0 : n;\n}', code: 'const words = ["{=a}", "x", "{=b}"];\nlet total = 0;\nfor (const word of words) total += toNumber(word);\nconsole.log(total / words.length);' },
  },
}
export default pack
