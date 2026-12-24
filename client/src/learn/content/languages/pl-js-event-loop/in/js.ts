import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* The event loop. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-loop-later': prog`
console.log("A");          // @a
setTimeout(() => {
  console.log("B");        // @b
}, {=ms});                 // @timer
console.log("C");          // @c
`,
    'pl-js-loop-queues': prog`
const now = {              // @start
  S: (f) => f(),
  P: (f) => queueMicrotask(f),
  T: (f) => setTimeout(f),
};
[..."{=o}"].forEach((k, i) => {
  now[k](() =>             // @line
    console.log(k + (i + 1))); // @out
});
`,
    'pl-js-loop-busy': prog`
const end = Date.now() + {=n};
setTimeout(() => {         // @timer
  console.log("timer");    // @run
}, 20);
while (Date.now() < end) {} // @busy
console.log("loop done");  // @done
`,
    'pl-js-loop-side': prog`
const wait = (name, ms) =>
  setTimeout(() => {
    console.log(name);     // @run
  }, ms);
wait("a", {=a});           // @a
wait("b", {=b});           // @b
console.log("go");         // @go
`,
  },
  syntax: {
    timers: [
      ['setTimeout(f, 500)', 'run f in half a second, at the earliest'],
      ';\n',
      ['setTimeout(() => say("hi"), 500)', 'a call with arguments needs a wrapper'],
      ';\n\nconst id = setTimeout(f, 500);\n',
      ['clearTimeout(id)', 'no, do not run it after all'],
      ';',
    ],
    lanes: [
      ['f()', 'now'],
      ';\n\n',
      ['promise.then(f)', 'soon: in the queue of the promises'],
      ';\n',
      ['queueMicrotask(f)', 'the same queue, without a promise'],
      ';\n\n',
      ['setTimeout(f)', 'later: in the queue of the timers'],
      ';',
    ],
    blocks: [
      ['while (Date.now() < end) {}', 'holds the thread'],
      '\n',
      ['fs.readFileSync(path)', 'holds it until the file is read'],
      ';\n',
      ['JSON.parse(hugeText)', 'holds it, if the text is huge'],
      ';\n\n',
      ['setTimeout(next)', 'lets others have a turn, then goes on'],
      ';\n',
      ['fs.readFile(path, f)', 'reads outside, and calls f when done'],
      ';',
    ],
    callbacks: [
      'fs.readFile(path, "utf8", ',
      ['(err, text) =>', 'called later: error first, then the data'],
      ' {\n  ',
      ['if (err)', 'null means that all went well'],
      ' return console.log("no file");\n  console.log(text);\n});\n\nconst id = ',
      ['setInterval(f, 1000)', 'run f every second'],
      ';\n',
      ['clearInterval(id)', 'and stop'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    'two-timers': {
      code: prog`
function say(x) {
  console.log(x);
}
setTimeout(say, 40, "a");
setTimeout(say, 10, "b");
say("c");
`,
      out: 'c\nb\na\n',
    },
    'one-more': {
      code: prog`
function say(x) {
  console.log(x);
}
setTimeout(() => say("T"));
queueMicrotask(() => {
  say("1");
  queueMicrotask(() => {
    say("2");
  });
});
`,
      out: '1\n2\nT\n',
    },
    'both-late': {
      code: prog`
function say(x) {
  console.log(x);
}
setTimeout(say, 20, "a");
setTimeout(say, 5, "b");
const end = Date.now() + 60;
while (Date.now() < end) {}
`,
      out: 'b\na\n',
    },
    interval: {
      code: prog`
let n = 0;
const id = setInterval(() => {
  n++;
  if (n === 3) {
    clearInterval(id);
  }
  console.log("round", n);
}, 5);
`,
      out: 'round 1\nround 2\nround 3\n',
    },
  },
  breaks: {
    'too-soon': {
      code: prog`
let result;
setTimeout(() => {
  result = 42;
}, 10);
console.log(result);
`,
      line: 5,
      kind: 'wrong',
      shows: 'undefined\n',
      why: 'The last line runs long before the timer. Whatever needs the result belongs into the function that gets it.',
      fix: prog`
let result;
setTimeout(() => {
  result = 42;
  console.log(result);
}, 10);
`,
      out: '42\n',
    },
    'still-empty': {
      code: prog`
const list = [];
const p = Promise.resolve("tea");
p.then((x) => {
  list.push(x);
});
console.log(list.length);
`,
      line: 6,
      kind: 'wrong',
      shows: '0\n',
      why: 'The promise is ready, but its function still has to stand in the queue until the program has ended.',
      fix: prog`
const list = [];
const p = Promise.resolve("tea");
p.then((x) => {
  list.push(x);
  console.log(list.length);
});
`,
      out: '1\n',
    },
    'wait-loop': {
      code: prog`
let done = false;
setTimeout(() => {
  done = true;
}, 10);
while (!done) {}
console.log("done");
`,
      line: 5,
      kind: 'forever',
      shows: '',
      why: 'The loop waits for the timer, and the timer waits for the loop to let go of the thread. Neither gives in.',
      fix: prog`
let done = false;
setTimeout(() => {
  done = true;
  console.log("done");
}, 10);
`,
      out: 'done\n',
    },
    'no-file': {
      code: prog`
const fs = require("fs");
const path = "nothing.txt";
fs.readFile(path, (err, text) => {
  console.log(text.length);
});
`,
      line: 4,
      kind: 'compile',
      shows: "TypeError: Cannot read properties of undefined (reading 'length')",
      match: "TypeError: Cannot read properties of undefined (reading 'length')",
      why: 'There is no such file, so err is set and text is undefined. Look at err before you touch the data.',
      fix: prog`
const fs = require("fs");
const path = "nothing.txt";
fs.readFile(path, (err, text) => {
  if (err) console.log("no file");
  else console.log(text.length);
});
`,
      out: 'no file\n',
    },
  },
  arrange: {
    cancel: {
      before: 'let id;',
      lines: ['function type(word) {', '  clearTimeout({{id|word}});', '  id = setTimeout(() => console.log("search", word), 20);', '}', 'for (const w of ["c", "ca", "cat"]) type({{w|id}});'],
      out: 'search cat\n',
    },
    countdown: {
      lines: ['function count(n) {', '  if (n === 0) return console.log("go");', '  console.log(n);\n  setTimeout({{() => count(n - 1)|count(n - 1)}}, 5);', '}', 'count({{3|2}});'],
      out: '3\n2\n1\ngo\n',
    },
  },
  makes: {
    reminders: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

for (const line of lines) {
  const [word, ms] = line.split(" ");
  // your code
}
console.log(lines.length, "set");
`,
      idiom: '`setTimeout(console.log, ms, word)` works as well: extra arguments are handed on.',
    },
    simulate: {
      starter: prog`
const fs = require("fs");
const [first, ...rest] = fs.readFileSync(0, "utf8").trim().split("\n");

const sets = {}; // sets["T1"] is ["P2"]
for (const line of rest) {
  const [who, names] = line.split(": ");
  sets[who] = names.split(" ");
}

const P = [];
const T = [];
// your code
`,
      idiom: 'These few lines are the whole secret of the event loop.',
    },
    portions: {
      starter: prog`
const fs = require("fs");
const [n, size] = fs.readFileSync(0, "utf8").split(" ").map(Number);

setTimeout(() => console.log("click"));

let sum = 0;
for (let i = 1; i <= n; i++) {
  sum += i;
  if (i % size === 0 || i === n) console.log("up to", i);
}
console.log("sum", sum);
`,
      idiom: 'In new browsers, `await scheduler.yield()` does the same: give the thread free, then go on.',
    },
    both: {
      starter: prog`
const fs = require("fs");
const [a, x, b, y] = fs.readFileSync(0, "utf8").trim().split(" ");

function both(f, g, done) {
  // your code
}

both(
  (cb) => setTimeout(() => cb(a), Number(x)),
  (cb) => setTimeout(() => cb(b), Number(y)),
  (results) => console.log(results),
);
`,
      idiom: 'With promises, this is `Promise.all([f, g])`. You have just built its heart.',
    },
  },
}
export default pack
