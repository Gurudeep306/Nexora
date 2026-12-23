import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions, in JavaScript. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-cond-question': prog`
const marks = Number(text);     // @start
const passed = marks >= 40;     // @ask,answer,store
`,
    'pl-cond-range': prog`
const ok = 3 <= x               // @start,low,out
        && x <= 7;              // @high,both,!out
`,
    'pl-cond-leap': prog`
const leap = (y % 4 === 0       // @start,d4,skip100
          && y % 100 !== 0)     // @d100,and,skip400,!skip100
          || y % 400 === 0;     // @d400,done,!skip400
`,
    'pl-cond-short': prog`
const big = x !== 0             // @start,left,skip,off,done
         && 10 / x >= 2;        // @right,!skip,!off
`,
    'pl-cond-demorgan': prog`
const left1 = !(a && b);        // @start1,row1
const right1 = !a || !b;        // @row1,same1
const left2 = !(a || b);        // @start2,row2
const right2 = !a && !b;        // @row2,same2
`,
    'pl-cond-truthy': prog`
const truth = Boolean(value);   // @start,test,done
`,
  },
  syntax: {
    store: [['const', 'makes a name that stays as it is'], ' ', ['passed', 'the name for the answer'], ' ', ['=', 'stores what is on its right'], ' ', ['marks >= 40', 'a question; its answer is true or false'], ';'],
    six: [['<', 'below'], '   ', ['<=', 'below or equal'], '   ', ['>', 'above'], '   ', ['>=', 'above or equal'], '   ', ['===', 'equal'], '   ', ['!==', 'not equal']],
    range: [['3 <= x', 'first question: is x at least 3?'], ' ', ['&&', 'and: both answers must be true'], ' ', ['x <= 7', 'second question: is x at most 7?']],
    logic: ['(', ['sat || sun', 'or: true when at least one is'], ') ', ['&&', 'and: true when both sides are'], ' ', ['!exam', 'not: turns true into false, false into true']],
    guard: [['x !== 0', 'the guard, always checked first'], ' ', ['&&', 'stops here when the guard is false'], ' ', ['10 / x >= 2', 'runs only when the guard is true']],
    empty: ['const typed = ', ['name', 'the text to test'], ' ', ['!==', 'is different from, types not converted'], ' ', ['""', 'text with nothing in it'], ';'],
  },
  bridge: {
    store: {
      code: prog`
const passed = marks >= 40;
console.log(passed);`,
      rows: {
        name: { code: 'const passed = …', look: 'const x =' },
        prints: { code: 'true', look: 'true' },
      },
    },
    range: {
      code: 'const ok = 3 <= x && x <= 7;',
      rows: {
        both: { code: '3 <= x && x <= 7', look: '&&' },
        chain: { code: '3 <= x <= 7', look: 'chain', means: 'always', note: 'Runs, but is always true: it compares true or false with 7.' },
        equal: { code: 'x === 9', look: '===', note: '== converts first, so "9" == 9 is true.' },
      },
    },
    logic: {
      code: 'const free = (sat || sun) && !exam;',
      rows: {
        and: { code: 'sat && sun', look: '&&' },
        or: { code: 'sat || sun', look: '||' },
        not: { code: '!exam', look: '!' },
      },
    },
    guard: {
      code: 'const big = x !== 0 && 10 / x >= 2;',
      rows: {
        stop: { code: 'a && b', look: '&&' },
        fallback: { code: 'name || "guest"', look: '||', means: 'value', note: 'Gives name, or "guest" when name is empty.' },
      },
    },
    empty: {
      code: 'const typed = name !== "";',
      rows: {
        number: { code: 'if (count)', look: 'if (count)', note: '0 and NaN are false, other numbers are true.' },
        text: { code: 'name !== ""', look: '!== ""', note: 'if (name) asks the same.' },
        list: { code: 'Boolean([])', look: 'truth of []', means: 'true', note: 'true: every array counts as true. Ask cart.length > 0.' },
      },
    },
  },
  labs: {
    store: {
      code: prog`
const marks = 72;
const passed = marks >= 40;
const topper = marks > 90;
console.log(passed);
console.log(topper);
`,
      out: 'true\nfalse\n',
    },
    edges: {
      code: prog`
const x = 10;
console.log(x < 10);
console.log(x <= 10);
console.log(x !== 10);
`,
      out: 'false\ntrue\nfalse\n',
    },
    not: {
      code: prog`
const rain = false;
const cold = false;
console.log(!rain && cold);
console.log(!(rain && cold));
`,
      out: 'false\ntrue\n',
    },
    guard: {
      code: prog`
const name = null;
console.log(name !== null && name.length > 3);
console.log("still running");
`,
      out: 'false\nstill running\n',
      ask: { options: ['`true`, then `still running`', '`false`, then `still running`', 'it crashes: null has no length'], miss: ['name is null, so the first question already says no.', '', 'It would, with the sides swapped. The guard goes first.'], why: 'name !== null is false, so && already knows the answer. name.length is never read.' },
    },
    truthy: {
      code: prog`
console.log(Boolean(0));
console.log(Boolean("0"));
console.log(Boolean([]));
`,
      out: 'false\ntrue\ntrue\n',
      ask: { options: ['`false`, then `false`, then `false`', '`false`, then `true`, then `false`', '`false`, then `true`, then `true`', '`true`, then `true`, then `false`'], miss: ['`"0"` is text with a character in it, so it is not empty.', 'Empty text is false in JavaScript, but an empty array is not.', '', 'The number 0 is the false one among numbers.'], why: 'The number 0 is false. "0" is text with a character in it, so true. And every array is true, even an empty one.' },
    },
  },
  breaks: {
    spelling: {
      kind: 'runtime',
      line: 1,
      code: prog`
const passed = True;
console.log(passed);
`,
      shows: prog`
main.js:1
const passed = True;
               ^

ReferenceError: True is not defined`,
      match: 'ReferenceError: True is not defined',
      why: 'JavaScript spells them true and false, all small letters.',
      fix: prog`
const passed = true;
console.log(passed);
`,
      out: 'true\n',
    },
    assign: {
      kind: 'wrong',
      line: 2,
      code: prog`
let x = 3;
const same = (x = 5);
console.log(same);
console.log("x is", x);
`,
      shows: '5\nx is 5\n',
      why: 'One = stores 5 in x and hands the 5 on. Three === ask.',
      fix: prog`
let x = 3;
const same = (x === 5);
console.log(same);
console.log("x is", x);
`,
      out: 'false\nx is 3\n',
    },
    either: {
      kind: 'wrong',
      line: 2,
      code: prog`
const day = 2;
const weekend = day === 6 || 7;
console.log(weekend);
`,
      shows: '7\n',
      why: 'day === 6 is false, so || hands over its right side: just 7, which counts as true. Ask the full question twice.',
      fix: prog`
const day = 2;
const weekend = day === 6 || day === 7;
console.log(weekend);
`,
      out: 'false\n',
    },
    order: {
      kind: 'runtime',
      line: 2,
      code: prog`
const name = null;
console.log(name.length > 3 && name !== null);
`,
      shows: prog`
main.js:2
console.log(name.length > 3 && name !== null);
                 ^

TypeError: Cannot read properties of null (reading 'length')`,
      match: "TypeError: Cannot read properties of null (reading 'length')",
      why: 'The left side runs first. A guard on the right is too late.',
      fix: prog`
const name = null;
console.log(name !== null && name.length > 3);
`,
      out: 'false\n',
    },
    truthy: {
      kind: 'wrong',
      line: 2,
      code: prog`
const cart = [];
const hasItems = Boolean(cart);
console.log(hasItems);
`,
      shows: 'true\n',
      why: 'Every array counts as true, even an empty one. Ask for its length.',
      fix: prog`
const cart = [];
const hasItems = cart.length > 0;
console.log(hasItems);
`,
      out: 'false\n',
    },
  },
  arrange: {
    range: {
      before: prog`
const [youngest, oldest] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);`,
      lines: [
        'const above = youngest {{>=|>}} 13;',
        'const below = oldest {{<=|<}} 19;',
        'const teens = above && below;',
        'console.log(teens ? "yes" : "no");',
      ],
      out: 'yes\n',
      free: [[0, 1]],
    },
    bonus: {
      before: prog`
let marks = Number(require("fs").readFileSync(0, "utf8"));`,
      lines: [
        'marks = marks + 5;',
        'const passed = marks {{>=|>}} 40;',
        'console.log(passed ? "yes" : "no");',
      ],
      out: 'yes\n',
    },
  },
  makes: {
    pass: {
      starter: prog`
const marks = Number(require("fs").readFileSync(0, "utf8"));
const passed = false;   // change this
console.log(passed ? "yes" : "no");
`,
      idiom: 'Yes-or-no names often start with `is` or `has`: `const isPass = marks >= 40`.',
    },
    leap: {
      starter: prog`
const year = Number(require("fs").readFileSync(0, "utf8"));
const leap = year % 4 === 0;   // not the whole rule yet
console.log(leap ? "yes" : "no");
`,
      idiom: 'Nothing ready-made, but `new Date(year, 1, 29).getDate() === 29` asks whether 29 February exists.',
    },
    average: {
      starter: prog`
const [total, count] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
const good = total / count >= 40;   // wrong when count is 0
console.log(good ? "yes" : "no");
`,
      idiom: 'For a missing value there is a short form: `name?.length > 3` never fails.',
    },
    digits: {
      starter: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
const two = n >= 10;
console.log(two ? "yes" : "no");
`,
      idiom: 'Often written as `10 <= n && n <= 99`. The short `10 <= n <= 99` runs, but is always true.',
    },
    left: {
      starter: prog`
const left = Number(require("fs").readFileSync(0, "utf8"));
const some = left !== 0;
console.log(some ? "yes" : "no");
`,
      idiom: 'For a list you will often see `if (cart.length)`: 0 counts as false.',
    },
  },
}
export default pack
