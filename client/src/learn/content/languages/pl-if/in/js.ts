import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

/** if, else and switch, in JavaScript. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-if-gate': prog`
if (marks >= 40) {   // @start,ask
  console.log("pass");   // @yes,!no
} else {   // @!yes
  console.log("fail");   // @no,!yes
}
console.log("done");   // @after
`,
    'pl-if-ladder': prog`
if (marks >= 90) {   // @start,t0
  console.log("A");   // @y0
} else if (marks >= 75) {   // @t1,!y0
  console.log("B");   // @y1,!y0
} else if (marks >= 60) {   // @t2,!y0,!y1
  console.log("C");   // @y2,!y0,!y1
} else if (marks >= 40) {   // @t3,!y0,!y1,!y2
  console.log("D");   // @y3,!y0,!y1,!y2
} else {   // @!y0,!y1,!y2,!y3
  console.log("F");   // @y4,!y0,!y1,!y2,!y3
}
`,
    'pl-if-nested': prog`
if (ticket === 1) {   // @start,q1
  if (age >= 18) {   // @q2,!buy
    console.log("come in");   // @in,!young,!buy
  } else {   // @!in,!buy
    console.log("too young");   // @young,!in,!buy
  }
} else {   // @!in,!young
  console.log("buy a ticket");   // @buy,!in,!young
}
`,
    'pl-if-jump': prog`
switch (place) {   // @start
  case 1:   // @c0
    console.log("gold");   // @l0
    break;
  case 2:   // @c1
    console.log("silver");   // @l1
  case 3:   // @c2
    console.log("bronze");   // @l2
    break;
  default:   // @c3
    console.log("thanks");   // @l3
}   // @end
`,
    'pl-if-choose': prog`
const bigger = a > b ? a : b;     // @start,fill,answer,pick
`,
  },
  syntax: {
    if: [['if', 'what follows runs only on a yes'], ' ', ['(marks >= 40)', 'the question, always in ( )'], ' ', ['{ … }', 'the yes block'], ' ', ['else', 'otherwise, on a no'], ' ', ['{ … }', 'the no block']],
    chain: [['}', 'ends the block before'], ' ', ['else if', 'asked only when every answer above was no'], ' ', ['(marks >= 40)', 'the next question'], ' ', ['{', 'its block starts']],
    case: [['case 2:', 'start here when the value is 2'], ' ', ['console.log("silver");', 'what to do'], ' ', ['break;', 'leave the switch; without it the next case runs too']],
    choose: [['count === 1', 'the question'], ' ', ['?', 'is it true?'], ' ', ['"item"', 'the value on a yes'], ' ', [':', 'otherwise'], ' ', ['"items"', 'the value on a no']],
    both: ['if (', ['ticket === 1', 'the outer question'], ' ', ['&&', 'two ifs, one inside the other, in one'], ' ', ['age >= 18', 'the inner question'], ') {'],
  },
  bridge: {
    if: {
      code: prog`
if (marks >= 40) {
  console.log("pass");
} else {
  console.log("fail");
}`,
      rows: {
        question: { code: 'if (marks >= 40)', look: 'if (c)' },
        block: { code: '{ … }', look: '{}', means: 'optional', note: 'May be left out for one line. Better not to.' },
        what: { code: 'if (3)', look: 'if (3)', note: 'A number is accepted; anything but 0 is a yes.' },
      },
    },
    chain: {
      code: prog`
if (marks >= 75) {
  console.log("B");
} else if (marks >= 40) {
  console.log("D");
} else {
  console.log("F");
}`,
      rows: {
        next: { code: 'else if', look: 'else if' },
        last: { code: 'else', look: 'else' },
      },
    },
    switch: {
      code: prog`
switch (day) {
  case 6:
  case 7:
    console.log("weekend");
    break;
  default:
    console.log("weekday");
}`,
      rows: {
        word: { code: 'switch (day)', look: 'switch (x)' },
        many: { code: 'case 6: case 7:', look: 'stacked' },
        end: { code: 'case 1: … break;', look: 'case 1: …', means: 'runs on', note: 'Without break it runs on into the next case.' },
        other: { code: 'default:', look: 'default:' },
      },
    },
    choose: {
      code: 'const word = count === 1 ? "item" : "items";',
      rows: {
        pick: { code: 'c ? a : b', look: '?:' },
      },
    },
    nested: {
      code: prog`
if (ticket === 1) {
  if (age >= 18) {
    console.log("come in");
  }
}`,
      rows: {
        flat: { code: 'ticket === 1 && age >= 18', look: '=== &&', note: 'The same as the two ifs, when neither has an else.' },
        belongs: { code: 'else', look: 'else', means: 'nearest', note: 'Without { } it belongs to the nearest if.' },
      },
    },
  },
  labs: {
    branch: {
      code: prog`
const marks = 35;
if (marks >= 40) {
  console.log("pass");
} else {
  console.log("fail");
  console.log(${BT}needs ${'$'}{40 - marks} more${BT});
}
console.log("done");
`,
      out: 'fail\nneeds 5 more\ndone\n',
    },
    order: {
      code: prog`
const marks = 82;
if (marks >= 40) {
  console.log("D");
} else if (marks >= 60) {
  console.log("C");
} else if (marks >= 75) {
  console.log("B");
} else {
  console.log("F");
}
`,
      out: 'D\n',
    },
    days: {
      code: prog`
const day = 6;
switch (day) {
  case 6:
  case 7:
    console.log("weekend");
    break;
  default:
    console.log("weekday");
}
`,
      out: 'weekend\n',
      ask: { why: '6 and 7 share one block, and the break after it leaves the switch.' },
    },
    plural: {
      code: prog`
const count = 0;
const word = count === 1 ? "item" : "items";
console.log(${BT}${'$'}{count} ${'$'}{word}${BT});
`,
      out: '0 items\n',
    },
    nested: {
      code: prog`
const ticket = 1;
const age = 12;
if (ticket === 1) {
  if (age >= 18) {
    console.log("come in");
  } else {
    console.log("too young");
  }
} else {
  console.log("buy a ticket");
}
`,
      out: 'too young\n',
    },
  },
  breaks: {
    block: {
      kind: 'wrong',
      line: [2, 4],
      code: prog`
const marks = 72;
if (marks < 40)
  console.log("fail");
  console.log("try again");
console.log("done");
`,
      shows: 'try again\ndone\n',
      why: 'Only the first line after the if belongs to it. The next one always runs, whatever the spaces suggest.',
      fix: prog`
const marks = 72;
if (marks < 40) {
  console.log("fail");
  console.log("try again");
}
console.log("done");
`,
      out: 'done\n',
    },
    separate: {
      kind: 'wrong',
      line: [5, 8],
      code: prog`
const marks = 82;
if (marks >= 75) {
  console.log("B");
}
if (marks >= 60) {
  console.log("C");
}
if (marks >= 40) {
  console.log("D");
}
`,
      shows: 'B\nC\nD\n',
      why: 'Three separate ifs are three separate questions, and 82 says yes to all of them. else if asks only after a no.',
      fix: prog`
const marks = 82;
if (marks >= 75) {
  console.log("B");
} else if (marks >= 60) {
  console.log("C");
} else if (marks >= 40) {
  console.log("D");
}
`,
      out: 'B\n',
    },
    stop: {
      kind: 'wrong',
      line: [7, 8],
      code: prog`
const place = 2;
switch (place) {
  case 1:
    console.log("gold");
    break;
  case 2:
    console.log("silver");
  case 3:
    console.log("bronze");
    break;
  default:
    console.log("thank you");
}
`,
      shows: 'silver\nbronze\n',
      why: 'A case runs on into the next one until a break stops it.',
      fix: prog`
const place = 2;
switch (place) {
  case 1:
    console.log("gold");
    break;
  case 2:
    console.log("silver");
    break;
  case 3:
    console.log("bronze");
    break;
  default:
    console.log("thank you");
}
`,
      out: 'silver\n',
    },
    half: {
      kind: 'compile',
      line: 2,
      code: prog`
const count = 1;
const word = count === 1 ? "item";
console.log(${BT}${'$'}{count} ${'$'}{word}${BT});
`,
      shows: prog`
main.js:2
const word = count === 1 ? "item";
                                 ^

SyntaxError: Unexpected token ';'`,
      match: "SyntaxError: Unexpected token ';'",
      why: 'The choice needs both values: what if the answer is no?',
      fix: prog`
const count = 1;
const word = count === 1 ? "item" : "items";
console.log(${BT}${'$'}{count} ${'$'}{word}${BT});
`,
      out: '1 item\n',
    },
    dangling: {
      kind: 'wrong',
      line: [3, 6],
      code: prog`
const ticket = 1;
const age = 12;
if (ticket === 1)
  if (age >= 18)
    console.log("come in");
else
  console.log("buy a ticket");
console.log("done");
`,
      shows: 'buy a ticket\ndone\n',
      why: 'An else belongs to the nearest if, however it is indented. Braces put it where you mean it.',
      fix: prog`
const ticket = 1;
const age = 12;
if (ticket === 1) {
  if (age >= 18) {
    console.log("come in");
  }
} else {
  console.log("buy a ticket");
}
console.log("done");
`,
      out: 'done\n',
    },
  },
  arrange: {
    grades: {
      before: prog`
const marks = Number(require("fs").readFileSync(0, "utf8"));`,
      lines: [
        'if (marks >= 75) {',
        '  console.log("B");',
        '} else if (marks {{>=|>}} 40) {',
        '  console.log("D");',
        '} else {',
        '  console.log("F");',
      ],
      after: prog`
}
`,
      out: 'D\n',
    },
    price: {
      before: prog`
const age = Number(require("fs").readFileSync(0, "utf8"));`,
      lines: [
        'let price = 20;',
        'if (age {{<|<=}} 5) {',
        '  price = 0;',
        '}',
        'console.log(price);',
      ],
      out: '20\n',
    },
  },
  makes: {
    result: {
      starter: prog`
const marks = Number(require("fs").readFileSync(0, "utf8"));
// add the other half
if (marks >= 40) {
  console.log("pass");
}
`,
      idiom: 'Give the 40 a name at the top: `const PASS_MARK = 40;`.',
    },
    fare: {
      starter: prog`
const age = Number(require("fs").readFileSync(0, "utf8"));
if (age < 5) {
  console.log("0");
} else {
  console.log("20");
}
`,
      idiom: '`} else if (age < 18) {` on one line keeps the chain flat, however long it gets.',
    },
    days: {
      starter: prog`
const day = Number(require("fs").readFileSync(0, "utf8"));
switch (day) {
  case 7:
    console.log("weekend");
    break;
  default:
    console.log("weekday");
}
`,
      idiom: 'Fixed pairs often go into an object instead: `{ 6: "weekend", 7: "weekend" }[day]`.',
    },
    bigger: {
      starter: prog`
const [a, b] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
const bigger = a;   // not always
console.log(bigger);
`,
      idiom: 'It comes with JavaScript: `Math.max(a, b)`.',
    },
    door: {
      starter: prog`
const [ticket, age] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
if (ticket === 1 && age >= 18) {
  console.log("come in");
} else {
  console.log("buy a ticket");
}
`,
      idiom: 'Often written flat, special cases first: `if (ticket !== 1)`, `else if (age < 18)`, `else`.',
    },
  },
}
export default pack
