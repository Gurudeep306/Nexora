import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'on-top': prog`
const fs = require("fs");

// This part reads the new message, and puts the rest into news.txt.
const [fresh, ...rest] = fs.readFileSync(0, "utf8").trimEnd().split("\n");
fs.writeFileSync("news.txt", rest.map((line) => line + "\n").join(""));

const old = fs.readFileSync("news.txt", "utf8");
fs.writeFileSync("news.txt", fresh + "\n" + old);

// This part prints the file, with line numbers.
fs.readFileSync("news.txt", "utf8").trimEnd().split("\n").forEach((line, i) => console.log(i + 1, line));
`,
  settings: prog`
const fs = require("fs");

// This part reads the name, and puts the rest into settings.txt.
const [name, ...rest] = fs.readFileSync(0, "utf8").trimEnd().split("\n");
fs.writeFileSync("settings.txt", rest.map((line) => line + "\n").join(""));

let value = "not set";
for (const line of fs.readFileSync("settings.txt", "utf8").split("\n")) {
  if (line.startsWith(name + "=")) {
    value = line.slice(name.length + 1);
  }
}
console.log(value);
`,
  unpaid: prog`
const fs = require("fs");

// This part puts the words of one input line into a file, one on each line.
const input = fs.readFileSync(0, "utf8").split("\n");
fs.writeFileSync("class.txt", input[0].replaceAll(" ", "\n") + "\n");
fs.writeFileSync("paid.txt", input[1].replaceAll(" ", "\n") + "\n");

const paid = new Set(fs.readFileSync("paid.txt", "utf8").split("\n"));
let missing = 0;
for (const name of fs.readFileSync("class.txt", "utf8").trimEnd().split("\n")) {
  if (!paid.has(name)) {
    console.log(name);
    missing++;
  }
}
if (missing === 0) {
  console.log("all paid");
}
`,
  chat: prog`
const fs = require("fs");

// This part puts the input into chat.txt.
fs.writeFileSync("chat.txt", fs.readFileSync(0, "utf8"));

let best = "nobody";
let most = 0;
let name = "";
let count = 0;
for (const line of fs.readFileSync("chat.txt", "utf8").trimEnd().split("\n")) {
  if (line.includes(": ")) {
    name = line.split(": ")[0];
    count = 0;
  }
  count++;
  if (count > most) {
    most = count;
    best = name;
  }
}
console.log(best, most);
`,
}
export default solutions
