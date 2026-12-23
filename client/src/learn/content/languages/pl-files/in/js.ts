import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-file-write': prog`
// list.txt holds old text       // @start
f = openSync("list.txt", "w");   // @open
for (const word of words)
  writeSync(f, word + "\n");     // @put
closeSync(f);                    // @close
// the end                       // @done`,
    'pl-file-lines': prog`
const text = read("prices.txt");
let total = 0;                   // @start
for (const line of lines(text))  // @end
  total += Number(line);         // @read
console.log(total);              // @done`,
    'pl-file-close': prog`
const f = openSync(name, "r");   // @open
try {
  for (const line of linesOf(f))
    check(line);                 // @read,fail
} finally {
  closeSync(f);                  // @close
}

// in the caller
print("all read");               // @done
// or, in its catch
print("bad line");               // @tell`,
    'pl-file-missing': prog`
let best = 0;                    // @start
try {
  best = readFileSync(name);     // @look,found
} catch (e) {
  if (e.code !== "ENOENT")       // @fail
    throw e;
  best = 0;                      // @plan
}
console.log(best);               // @done`,
  },
  syntax: {
    write: [
      'const fs = ',
      ['require("fs")', 'the tools for files'],
      ';\n\n',
      ['fs.writeFileSync', 'open, empty, write and close in one'],
      '("list.txt", "tea',
      ['\\n', 'ends the line'],
      '");\n',
      ['fs.appendFileSync', 'the same, but adds at the end'],
      '("list.txt", "milk\\n");',
    ],
    lines: [
      'const text = fs.readFileSync("prices.txt", ',
      ['"utf8"', 'gives text; without it, bytes'],
      ');\nfor (const line of text',
      ['.trimEnd()', 'drops the last newline'],
      ['.split("\\n")', 'cuts the text into lines'],
      ') {\n  console.log(',
      ['line', 'a text, not a number'],
      ');\n}',
    ],
    close: [
      'const f = ',
      ['fs.openSync', 'opens, and leaves the closing to you'],
      '("marks.txt", "r");\ntry {\n  work(f);\n} ',
      ['finally', 'runs on every way out'],
      ' {\n  ',
      ['fs.closeSync(f);', 'so the close can’t be skipped'],
      '\n}',
    ],
    missing: [
      'let best = 0;\ntry {\n  best = Number(',
      ['fs.readFileSync', 'throws if there is no such file'],
      '("best.txt", "utf8"));\n} catch (e) {\n  if (e.code !== ',
      ['"ENOENT"', 'short for: no such file'],
      ') ',
      ['throw e;', 'any other reason is not for us'],
      '\n}',
    ],
  },
  bridge: {
    write: {
      code: 'fs.writeFileSync("list.txt", "tea\\n");',
      rows: {
        write: { code: 'fs.writeFileSync(name, text)', look: 'write in one call', note: 'It opens and closes by itself.' },
        add: { code: 'fs.appendFileSync(name, text)', look: 'append' },
        all: { code: 'fs.readFileSync(name, "utf8")', look: 'read in one call' },
      },
    },
    lines: {
      code: prog`
const text = fs.readFileSync("list.txt", "utf8");
for (const line of text.trimEnd().split("\n")) {
  console.log(line);
}`,
      rows: {
        loop: { code: 'for (const line of text.split("\\n"))', look: 'split', means: 'all in memory' },
        mark: { code: 'cut off by split', look: 'cut off', note: 'But an extra empty line follows the last newline.' },
        stop: { code: 'by itself', look: 'by itself' },
      },
    },
    close: {
      code: prog`
const f = fs.openSync("list.txt", "r");
try {
  use(f);
} finally {
  fs.closeSync(f);
}`,
      rows: {
        how: { code: 'try { … } finally { … }', look: 'finally' },
        when: { code: 'at the end of the block', look: 'block' },
        forget: { code: 'too many open files', look: 'too many open files', note: '`readFileSync` and `writeFileSync` close by themselves.' },
      },
    },
    missing: {
      code: prog`
try {
  text = fs.readFileSync("best.txt", "utf8");
} catch (e) {
  console.log("no such file");
}`,
      rows: {
        says: { code: 'Error: ENOENT', look: 'an exception' },
        only: { code: 'e.code === "ENOENT"', look: 'by its code' },
        ask: { code: 'fs.existsSync("best.txt")', look: 'exists' },
      },
    },
  },
  labs: {
    write: {
      code: prog`
const fs = require("fs");

fs.writeFileSync("list.txt", "tea\nmilk\n");
fs.writeFileSync("list.txt", "rice\n");

const text = fs.readFileSync("list.txt", "utf8");
process.stdout.write(text);
`,
      out: 'rice\n',
    },
    lines: {
      code: prog`
const fs = require("fs");

fs.writeFileSync("list.txt", "tea\n\nmilk\n");

let count = 0;
const text = fs.readFileSync("list.txt", "utf8");
for (const line of text.trimEnd().split("\n")) {
  count++;
  console.log(count, line);
}
console.log(count, "lines");
`,
      out: '1 tea\n2 \n3 milk\n3 lines\n',
    },
    close: {
      code: prog`
const fs = require("fs");

fs.writeFileSync("marks.txt", "80\nx\n");

function readMarks() {
  const f = fs.openSync("marks.txt", "r");
  try {
    const text = fs.readFileSync(f, "utf8");
    for (const line of text.trimEnd().split("\n")) {
      const n = Number(line);
      if (Number.isNaN(n)) throw new Error("no number");
      console.log(n);
    }
  } finally {
    fs.closeSync(f);
    console.log("closed");
  }
}

try {
  readMarks();
} catch {
  console.log("bad line");
}
`,
      out: '80\nclosed\nbad line\n',
    },
    missing: {
      code: prog`
const fs = require("fs");

fs.rmSync("visits.txt", { force: true });   // so that this is the first run

function visit() {
  let n = 0;
  try {
    n = Number(fs.readFileSync("visits.txt", "utf8"));
  } catch (e) {
    if (e.code !== "ENOENT") throw e;       // not there: n stays 0
  }
  n++;
  fs.writeFileSync("visits.txt", String(n));
  console.log("visit", n);
}

visit();
visit();
`,
      out: 'visit 1\nvisit 2\n',
    },
  },
  breaks: {
    write: {
      code: prog`
const fs = require("fs");

fs.writeFileSync("list.txt", "tea\n");
fs.writeFileSync("list.txt", "milk\n");

process.stdout.write(fs.readFileSync("list.txt", "utf8"));
`,
      kind: 'wrong',
      line: 4,
      shows: 'milk\n',
      why: 'The second `writeFileSync` starts from empty again, and tea is gone. To add at the end, use `appendFileSync`.',
      fix: prog`
const fs = require("fs");

fs.writeFileSync("list.txt", "tea\n");
fs.appendFileSync("list.txt", "milk\n");

process.stdout.write(fs.readFileSync("list.txt", "utf8"));
`,
      out: 'tea\nmilk\n',
    },
    lines: {
      code: prog`
const fs = require("fs");
fs.writeFileSync("list.txt", "tea\nmilk\ntea\n");

const text = fs.readFileSync("list.txt", "utf8");
let lines = 0;
let tea = 0;
for (const line of text.split("\n")) {
  lines++;
  if (line === "tea") tea++;
}
console.log(lines + " lines, " + tea + " tea");
`,
      kind: 'wrong',
      line: [7, 8],
      shows: '4 lines, 2 tea\n',
      why: 'The text ends with a newline. `split` cuts there too, and hands you one more, empty piece behind it.',
      fix: prog`
const fs = require("fs");
fs.writeFileSync("list.txt", "tea\nmilk\ntea\n");

const text = fs.readFileSync("list.txt", "utf8");
let lines = 0;
let tea = 0;
for (const line of text.trimEnd().split("\n")) {
  lines++;
  if (line === "tea") tea++;
}
console.log(lines + " lines, " + tea + " tea");
`,
      out: '3 lines, 2 tea\n',
    },
    close: {
      code: prog`
const fs = require("fs");

const f = fs.createWriteStream("list.txt");
f.write("tea\n");
f.write("milk\n");

const text = fs.readFileSync("list.txt", "utf8");
console.log(text.trimEnd().split("\n").length, "lines");
`,
      kind: 'runtime',
      line: [7, 5, 3],
      shows: "Error: ENOENT: no such file or directory, open 'list.txt'\n    at Object.openSync (node:fs)\n    at Object.readFileSync (node:fs)\n    at Object.<anonymous> (main.js:7:17)",
      match: "ENOENT: no such file or directory, open 'list.txt'",
      why: 'A write stream works in the background. When the next line reads, the file has not even been made. End the stream, and wait for its `finish`.',
      fix: prog`
const fs = require("fs");

const f = fs.createWriteStream("list.txt");
f.write("tea\n");
f.write("milk\n");
f.end();
f.on("finish", () => {
  const text = fs.readFileSync("list.txt", "utf8");
  console.log(text.trimEnd().split("\n").length, "lines");
});
`,
      out: '2 lines\n',
    },
    missing: {
      code: prog`
const fs = require("fs");

const best = fs.readFileSync("best.txt", "utf8");
console.log("best:", best);
`,
      kind: 'runtime',
      line: 3,
      shows: "Error: ENOENT: no such file or directory, open 'best.txt'\n    at Object.openSync (node:fs)\n    at Object.readFileSync (node:fs)\n    at Object.<anonymous> (main.js:3:17)",
      match: "ENOENT: no such file or directory, open 'best.txt'",
      why: 'ENOENT is short for “no such entry”, and the message names the file. On the first run that is normal, so plan for it.',
      fix: prog`
const fs = require("fs");

let best = "0";
try {
  best = fs.readFileSync("best.txt", "utf8");
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
console.log("best:", best);
`,
      out: 'best: 0\n',
    },
  },
  arrange: {
    add: {
      before: prog`
const fs = require("fs");
fs.writeFileSync("list.txt", "old\n");
`,
      lines: [
        'fs.{{writeFileSync|appendFileSync}}("list.txt", "tea\\n");',
        'fs.{{appendFileSync|writeFileSync}}("list.txt", "milk\\n");',
        'const text = {{fs.readFileSync("list.txt", "utf8")|"list.txt"}};',
        'process.stdout.write(text);',
      ],
      out: 'tea\nmilk\n',
    },
    safe: {
      before: prog`
const fs = require("fs");

function toNumber(text) {
  const n = Number(text);
  if (Number.isNaN(n)) throw new Error("no number");
  return n;
}
function close(f) {
  fs.closeSync(f);
  console.log("closed");
}

for (const text of ["7", "x"]) {
  fs.writeFileSync("mark.txt", text);
`,
      lines: [
        '  const f = fs.openSync("mark.txt", "r");',
        '  try {',
        '    console.log({{toNumber(fs.readFileSync(f, "utf8"))|fs.readFileSync(f, "utf8")}});',
        '  } catch (e) {',
        '    console.log({{e.message|e.name}});',
        '  } finally {',
        '    close(f);',
      ],
      after: '  }\n}\n',
      out: '7\nclosed\nno number\nclosed\n',
    },
  },
  makes: {
    save: {
      idiom: '`words.join("\\n") + "\\n"` writes the whole list in one call.',
      starter: prog`
const fs = require("fs");
const [, line] = fs.readFileSync(0, "utf8").split("\n");
const words = line.split(" ");

fs.writeFileSync("list.txt", "");
for (const word of words) {
  // add the word to list.txt, on a line of its own
}

let number = 0;
for (const line of fs.readFileSync("list.txt", "utf8").trimEnd().split("\n")) {
  number++;
  console.log(number, line);
}
`,
    },
    total: {
      idiom: '`const [name, price] = line.split(" ")` takes the line apart in one go.',
      starter: prog`
const fs = require("fs");
fs.writeFileSync("prices.txt", fs.readFileSync(0, "utf8"));

let items = 0;
let total = 0;
for (const line of fs.readFileSync("prices.txt", "utf8").trimEnd().split("\n")) {
  // an empty line, or an item such as "tea 20"
  items += line.length;
}
console.log(items, total);
`,
    },
    sum: {
      idiom: '`finally` closes; the `catch` before it deals with the error.',
      starter: prog`
const fs = require("fs");
fs.writeFileSync("marks.txt", fs.readFileSync(0, "utf8"));

function close(f) {
  fs.closeSync(f);
  console.log("closed");
}

function totalOf(f) {
  let total = 0;
  for (const line of fs.readFileSync(f, "utf8").trimEnd().split("\n")) {
    const n = Number(line);
    if (Number.isNaN(n)) throw new Error("no number");
    total += n;
  }
  return total;
}

const f = fs.openSync("marks.txt", "r");
// what if totalOf fails?
console.log(totalOf(f));
close(f);
`,
    },
    best: {
      idiom: '`Math.max(old, score)` could decide it; writing only when needed saves a trip.',
      starter: prog`
const fs = require("fs");
const [old, line] = fs.readFileSync(0, "utf8").split("\n");
const score = Number(line);
if (old === "none") fs.rmSync("best.txt", { force: true });
else fs.writeFileSync("best.txt", old + "\n");

// read best.txt if it exists, and save score if it is better


console.log(fs.existsSync("best.txt") ? fs.readFileSync("best.txt", "utf8").trimEnd() : "no file");
`,
    },
  },
}
export default pack
