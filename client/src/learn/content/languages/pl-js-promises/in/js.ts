import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Promises. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-pro-settle': prog`
const p =
  new Promise((yes, no) => { // @make
    setTimeout(yes, {=a}, "tea"); // @yes
    setTimeout(no, {=b}, "rain"); // @no
  });
p.then(                    // @then
  (x) => console.log("got", x), // @got
  (e) => console.log("fail:", e), // @failed
);
`,
    'pl-js-pro-await': prog`
async function make() {
  console.log("boil");     // @boil
  await null;              // @wait
  console.log("tea");      // @tea
}
async function main() {
  {=how};                  // @call
  console.log("drink");    // @drink
}
main();
`,
    'pl-js-pro-chain': prog`
const half = (x) => {
  if (x % 2)
    throw Error(x + " is odd");
  return x / 2;
};
Promise.resolve({=n})      // @start
  .then(half)              // @one
  .then(half)              // @two
  .catch((e) => e.message) // @catch
  .then((x) => console.log(x)); // @after
`,
    'pl-js-pro-together': prog`
const job = (x, ms, ok) =>
  new Promise((yes, no) => {
    const f = ok ? yes : no;
    setTimeout(f, ms, x);
  });
Promise.{=how}([           // @how
  job("a", {=a}, true),
  job("b", {=b}, {=ok}),   // @jobs
]).then(
  (r) => console.log("ok", r), // @ok
  (r) => console.log("no", r), // @no
);
`,
  },
  syntax: {
    states: [
      'const p = ',
      ['new Promise((resolve, reject) => {', 'the function runs at once'],
      '\n  setTimeout(() => ',
      ['resolve("tea")', 'fulfilled, with this value'],
      ', 500);\n  // or ',
      ['reject(new Error("no"))', 'rejected, with this error'],
      '\n});\n\n',
      ['p.then((x) => …)', 'when it is fulfilled'],
      '\n',
      ['Promise.resolve(5)', 'a promise that is fulfilled already'],
    ],
    async: [
      ['async function show(name)', 'always gives back a promise'],
      ' {\n  const text = ',
      ['await load(name)', 'step aside until it is there'],
      ';\n  ',
      ['return text.length', 'fulfils the promise of show'],
      ';\n}\n\n',
      ['const n = await show("a")', 'for this, the caller must wait, too'],
      ';\n',
      ['async (x) => …', 'arrows can be async as well'],
    ],
    catching: [
      ['try', 'errors in here …'],
      ' {\n  const text = ',
      ['await load("a")', 'only with await do you see them'],
      ';\n} ',
      ['catch (e)', '… land here'],
      ' {\n  console.log(e.message);\n} ',
      ['finally', 'in both cases, at the end'],
      ' {\n  close();\n}\n\nload("a")\n  ',
      ['.catch((e) => "")', 'the same in a chain, with a reserve value'],
      '\n  .then(use);',
    ],
    four: [
      ['Promise.all(list)', 'all results, or the first error'],
      '\n',
      ['Promise.allSettled(list)', 'how each one ended. Never fails'],
      '\n',
      ['Promise.any(list)', 'the first success'],
      '\n',
      ['Promise.race(list)', 'the first one decided, good or bad'],
      '\n\nconst [a, b] = ',
      ['await Promise.all([load("a"), load("b")])', 'both start at once'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    'at-once': {
      code: prog`
console.log("1");
new Promise(() => {
  console.log("2");
});
console.log("3");
`,
      out: '1\n2\n3\n',
    },
    seven: {
      code: prog`
async function seven() {
  return 7;
}
console.log(seven());
`,
      out: 'Promise { 7 }\n',
    },
    recover: {
      code: prog`
Promise.reject(new Error("no"))
  .catch(() => 5)
  .then((x) => console.log(x + 1));
`,
      out: '6\n',
    },
    mixed: {
      code: prog`
const two = Promise.resolve(2);
Promise.all([1, two])
  .then((all) => console.log(all));
`,
      out: '[ 1, 2 ]\n',
    },
  },
  breaks: {
    'lost-value': {
      code: prog`
Promise.resolve(21)
  .then((x) => {
    x * 2;
  })
  .then((x) => console.log(x));
`,
      line: 3,
      kind: 'wrong',
      shows: 'undefined\n',
      why: 'The next then gets what this function gives back. With braces around it, you have to write return.',
      fix: prog`
Promise.resolve(21)
  .then((x) => {
    return x * 2;
  })
  .then((x) => console.log(x));
`,
      out: '42\n',
    },
    open: {
      code: prog`
async function isOpen() {
  return false;
}
async function main() {
  if (isOpen()) {
    console.log("come in");
  } else {
    console.log("closed");
  }
}
main();
`,
      line: 5,
      kind: 'wrong',
      shows: 'come in\n',
      why: 'isOpen() gives a promise, and a promise is an object. Every object counts as true. Await it to get the false inside.',
      fix: prog`
async function isOpen() {
  return false;
}
async function main() {
  if (await isOpen()) {
    console.log("come in");
  } else {
    console.log("closed");
  }
}
main();
`,
      out: 'closed\n',
    },
    escaped: {
      code: prog`
async function load() {
  throw new Error("oops");
}
async function main() {
  try {
    load();
    console.log("fine");
  } catch {
    console.log("caught");
  }
}
main();
`,
      line: 6,
      kind: 'runtime',
      shows: 'fine\nError: oops',
      match: 'Error: oops',
      why: 'load() gives a rejected promise and throws nothing here. With await, the error arrives inside try.',
      fix: prog`
async function load() {
  throw new Error("oops");
}
async function main() {
  try {
    await load();
    console.log("fine");
  } catch {
    console.log("caught");
  }
}
main();
`,
      out: 'caught\n',
    },
    'map-async': {
      code: prog`
const double = async (x) => x * 2;
async function main() {
  const list = [1, 2].map(double);
  console.log(list);
}
main();
`,
      line: 3,
      kind: 'wrong',
      shows: '[ Promise { 2 }, Promise { 4 } ]\n',
      why: 'map collects what double gives back, and that is a promise each time. Promise.all waits for the whole list.',
      fix: prog`
const double = async (x) => x * 2;
async function main() {
  const list = await Promise.all(
    [1, 2].map(double),
  );
  console.log(list);
}
main();
`,
      out: '[ 2, 4 ]\n',
    },
  },
  arrange: {
    blink: {
      before: 'const wait = (ms) => new Promise((yes) => setTimeout(yes, ms));',
      lines: ['{{async function|function}} blink() {\n  console.log("on");', '  {{await wait(10)|wait(10)}};', '  console.log("off");\n}', 'blink();\nconsole.log("go");'],
      out: 'on\ngo\noff\n',
    },
    finally: {
      before: 'const load = async () => { throw new Error("no file"); };',
      lines: ['async function main() {', '  try {\n    console.log({{await load()|load}});', '  } {{catch (e)|finally}} {\n    console.log(e.message);', '  } finally {\n    console.log("closed");\n  }\n}', 'main();'],
      out: 'no file\nclosed\n',
    },
  },
  makes: {
    wrap: {
      starter: prog`
const fs = require("fs");
const dishes = fs.readFileSync(0, "utf8").trim().split("\n");

function oven(dish, cb) {
  setTimeout(() => {
    if (dish === "stone") cb(new Error("cannot bake " + dish));
    else cb(null, dish + " is ready");
  }, 5);
}

function bake(dish) {
  // your code
  return Promise.resolve("?");
}

for (const dish of dishes) {
  bake(dish).then(
    (result) => console.log(result),
    (err) => console.log("sorry:", err.message),
  );
}
`,
      idiom: 'Node does this for you: `util.promisify(oven)`.',
    },
    'in-order': {
      starter: prog`
const fs = require("fs");
const names = fs.readFileSync(0, "utf8").trim().split(" ");

function load(name) {
  return new Promise((yes) => {
    setTimeout(() => yes(name.length), 50 - 8 * name.length);
  });
}

async function main() {
  let total = 0;
  // your code
  console.log("total", total);
}
main();
`,
      idiom: '`for … of` with await in it. Never `forEach` with async.',
    },
    retry: {
      starter: prog`
const fs = require("fs");
const [fails, n] = fs.readFileSync(0, "utf8").split(" ").map(Number);

let tries = 0;
async function ask() {
  tries++;
  if (tries <= fails) throw new Error("try " + tries + " failed");
  return "answer on try " + tries;
}

async function retry(f, n) {
  return f(); // your code
}

retry(ask, n).then(
  (x) => console.log(x),
  (e) => console.log("gave up:", e.message),
);
`,
      idiom: 'Real programs wait between two tries, a little longer each time.',
    },
    report: {
      starter: prog`
const fs = require("fs");
const names = fs.readFileSync(0, "utf8").trim().split(" ");

let running = 0;
let most = 0;
function load(name) {
  most = Math.max(most, ++running);
  return new Promise((yes, no) => {
    setTimeout(() => {
      running--;
      if (name === "stone") no(new Error("cannot load " + name));
      else yes(name.length);
    }, 60 - 10 * name.length);
  });
}

async function main() {
  // your code
  console.log("at once", most);
}
main();
`,
      idiom: '`allSettled` when each one counts for itself, `all` when you need every single one.',
    },
  },
}
export default pack
