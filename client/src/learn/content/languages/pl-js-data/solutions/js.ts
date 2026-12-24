import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lines: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

for (const [i, line] of lines.entries()) {
  let person;
  try {
    person = JSON.parse(line);
  } catch {
    console.log("line", i + 1, "is not JSON");
    continue;
  }
  const sum = person.marks.reduce((a, b) => a + b, 0);
  console.log(person.name, sum);
}
`,
  due: prog`
const fs = require("fs");
const [day, n] = fs.readFileSync(0, "utf8").trim().split(" ");

const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const d = new Date(day);
d.setUTCDate(d.getUTCDate() + Number(n));
console.log(d.toISOString().slice(0, 10), names[d.getUTCDay()]);
`,
  plates: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const plate = /^[A-Z]{2} \d{2} [A-Z]{1,2} \d{4}$/;
for (const line of lines) {
  console.log(plate.test(line) ? "ok" : "no");
}
`,
  hide: prog`
const fs = require("fs");
const text = fs.readFileSync(0, "utf8").trimEnd();

const phone = /\b\d{6}(\d{4})\b/g;
console.log(text.replace(phone, "******$1"));
`,
}
export default solutions
