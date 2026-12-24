import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    'on-top': {
      starter: prog`
const fs = require("fs");

// This part reads the new message, and puts the rest into news.txt.
const [fresh, ...rest] = fs.readFileSync(0, "utf8").trimEnd().split("\n");
fs.writeFileSync("news.txt", rest.map((line) => line + "\n").join(""));

// your code here
console.log("new:", fresh);

// This part prints the file, with line numbers.
fs.readFileSync("news.txt", "utf8").trimEnd().split("\n").forEach((line, i) => console.log(i + 1, line));
`,
      idiom: '`writeFileSync` always starts from empty. `appendFileSync` adds, but only at the end.',
    },
    settings: {
      starter: prog`
const fs = require("fs");

// This part reads the name, and puts the rest into settings.txt.
const [name, ...rest] = fs.readFileSync(0, "utf8").trimEnd().split("\n");
fs.writeFileSync("settings.txt", rest.map((line) => line + "\n").join(""));

let value = "not set";
// your code here
console.log(value);
`,
      idiom: 'To look up many names, read the file once into a `Map`. A later line then replaces an older one.',
    },
    unpaid: {
      starter: prog`
const fs = require("fs");

// This part puts the words of one input line into a file, one on each line.
const input = fs.readFileSync(0, "utf8").split("\n");
fs.writeFileSync("class.txt", input[0].replaceAll(" ", "\n") + "\n");
fs.writeFileSync("paid.txt", input[1].replaceAll(" ", "\n") + "\n");

// your code here
`,
      idiom: 'A text that ends in a newline gives an empty last piece after `split`. `trimEnd()` before it avoids that.',
    },
    chat: {
      starter: prog`
const fs = require("fs");

// This part puts the input into chat.txt.
fs.writeFileSync("chat.txt", fs.readFileSync(0, "utf8"));

let best = "nobody";
let most = 0;
// your code here
console.log(best, most);
`,
      idiom: 'Without `trimEnd()` the last message would seem one line longer: after the last newline, `split` gives an empty piece.',
    },
  },
}
export default pack
