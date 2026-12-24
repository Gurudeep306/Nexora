import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Arrays in JavaScript. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-arr-index': prog`
// a: the numbers in the picture   @start
console.log(a[i]);           // @where,read
// the next line                @after
`,
    'pl-arr-bounds': prog`
const a = [3, 1, 4, 1, 5];   // @start
console.log(a[i]);           // @ask,read,stop
`,
    'pl-arr-insert': prog`
// xs: the list in the picture   @start
xs.splice(at, 0, 15);        // @shift,put
console.log(xs.join(" "));   // @after
`,
    'pl-arr-grow': prog`
const xs = [];               // @start
for (let x = 1; x <= n; x++) {
  // full? a bigger block       @full,bigger,copy,free
  xs.push(x);                // @push
}
console.log(xs.length);      // @after
`,
  },
  syntax: {
    fixed: [
      ['const', 'the name stays; the items may still change'],
      ' a = ',
      ['[3, 1, 4, 1, 5]', 'an array: square brackets, commas between the items'],
      ';\n',
      ['a[2]', 'the third item: positions start at 0'],
      ' = ',
      ['9', 'the 4 is replaced; nothing moves'],
      ';\nconsole.log(',
      ['a.length', 'how many items: 5'],
      ', ',
      ['a.at(-1)', 'at() can count from the end: the last item'],
      ');',
    ],
    safe: [
      'if (',
      ['i >= 0', 'not below 0'],
      ' && ',
      ['i < a.length', 'and not past the last one'],
      ') {\n  ',
      ['console.log(a[i]);', 'safe: the position exists'],
      '\n} else {\n  ',
      ['console.log("no item", i);', 'the array was never asked'],
      '\n}',
    ],
    ops: [
      ['const xs = [];', 'an empty array'],
      '\n',
      ['xs.push(20);', 'add at the end'],
      '\n',
      ['xs.unshift(10);', 'put 10 at the front; the rest move right'],
      '\n',
      ['xs.splice(1, 0, 15);', 'at position 1: remove none, put in 15'],
      '\n',
      ['xs.splice(1, 1);', 'at position 1: remove one'],
      '\n',
      ['xs.pop();', 'take out the last one'],
    ],
    reserve: [
      'const xs = ',
      ['new Array(1000)', '1000 empty places'],
      ['.fill(0)', 'and a 0 in every one'],
      ';\n',
      ['xs[0] = 7;', 'so fill the places; do not push'],
    ],
  },
  bridge: {
    fixed: {
      code: 'const a = [3, 1, 4, 1, 5];\na[2] = 9;\nconsole.log(a.length);',
      rows: {
        make: { code: 'const a = [3, 1, 4, 1, 5];', look: '[…]', means: 'grows', note: 'It can grow. `const` fixes the name, not the items.' },
        zeros: { code: 'new Array(5).fill(0)', look: 'fill' },
        length: { code: 'a.length', look: '.length' },
        last: { code: 'a.at(-1)', look: 'at' },
        copy: { code: 'const b = a;', look: '=', means: 'shared', note: 'Two names, one array. For a copy, write `[...a]`.' },
      },
    },
    safe: {
      code: 'if (i >= 0 && i < a.length) {\n  console.log(a[i]);\n}',
      rows: {
        past: { code: 'a[5]', look: 'a[5]', means: 'undefined', note: '`undefined`, and no error. The mistake shows up later, often as NaN.' },
        minus: { code: 'a[-1]', look: 'a[-1]', means: 'undefined', note: '`undefined`. For the last item, write `a.at(-1)`.' },
        checked: { code: 'if (i >= 0 && i < a.length)', look: '&&' },
      },
    },
    ops: {
      code: 'const xs = [];\nxs.push(20);\nxs.splice(1, 0, 15);\nxs.splice(1, 1);\nxs.pop();',
      rows: {
        empty: { code: 'const xs = [];', look: '[]' },
        add: { code: 'xs.push(20)', look: 'push' },
        insert: { code: 'xs.splice(1, 0, 15)', look: 'splice', note: 'At 1, remove 0 items, put in 15.' },
        remove: { code: 'xs.splice(1, 1)', look: 'splice', note: 'At 1, remove 1 item.' },
        pop: { code: 'xs.pop()', look: 'pop()' },
        value: { code: 'xs.filter((x) => x !== 7)', look: 'filter', means: 'all', note: 'Makes a new array without any 7. Keep the result.' },
      },
    },
    reserve: {
      code: 'const xs = new Array(1000).fill(0);\nxs[0] = 7;',
      rows: {
        see: { none: true, instead: 'JavaScript hides it. You only see `xs.length`.' },
        ask: { code: 'new Array(1000).fill(0)', look: 'fill', note: 'These are 1000 real items, not empty places.' },
        factor: { code: 'the engine decides', look: 'engine', note: 'Chrome and Node (V8) take half as much again, and 16 more.' },
      },
    },
  },
  labs: {
    change: {
      code: prog`
const a = [3, 1, 4, 1, 5];
a[2] = 9;
console.log(a.join(" "));
console.log("length", a.length);
console.log("last", a.at(-1));
`,
      out: '3 1 9 1 5\nlength 5\nlast 5\n',
    },
    safe: {
      code: prog`
const a = [3, 1, 4, 1, 5];
const i = Number(require("fs").readFileSync(0, "utf8"));
if (i >= 0 && i < a.length) {
  console.log(a[i]);
} else {
  console.log("no item", i);
}
`,
      out: 'no item 5\n',
    },
    follow: {
      code: prog`
const xs = [10, 20, 30];
xs.splice(1, 0, 15);
xs.shift();              // removes the first
xs.push(40);
console.log(xs);
`,
      out: '[ 15, 20, 30, 40 ]\n',
    },
    copies: {
      code: prog`
// JavaScript hides the capacity, so this counts the same steps by hand.
let length = 0;
let capacity = 0;
let copied = 0;
for (let x = 0; x < 10; x++) {
  if (length === capacity) {
    copied += length;           // everything moves
    capacity = capacity === 0 ? 1 : capacity * 2;
    console.log("room for", capacity);
  }
  length++;
}
console.log("copied", copied);
`,
      out: 'room for 1\nroom for 2\nroom for 4\nroom for 8\nroom for 16\ncopied 15\n',
    },
  },
  breaks: {
    'from-one': {
      code: prog`
const a = [3, 1, 4, 1, 5];
let total = 0;
for (let i = 1; i < a.length; i++) {
  total += a[i];
}
console.log(total);
`,
      line: 3,
      kind: 'wrong',
      shows: '11\n',
      why: 'The count starts at 1, but the first item is at 0. The 3 was never added.',
      fix: prog`
const a = [3, 1, 4, 1, 5];
let total = 0;
for (let i = 0; i < a.length; i++) {
  total += a[i];
}
console.log(total);
`,
      out: '14\n',
    },
    'too-far': {
      code: prog`
const a = [3, 1, 4, 1, 5];
for (let i = 0; i <= a.length; i++) {
  console.log(a[i]);
}
`,
      line: 2,
      kind: 'wrong',
      shows: '3\n1\n4\n1\n5\nundefined\n',
      why: 'Position 5 has nothing, so the answer is `undefined`. No error tells you. Add it to a number and you get NaN.',
      fix: prog`
const a = [3, 1, 4, 1, 5];
for (const x of a) {
  console.log(x);
}
`,
      out: '3\n1\n4\n1\n5\n',
    },
    slip: {
      code: prog`
const xs = [5, 7, 1];
delete xs[1];
console.log(xs.length, xs);
`,
      line: 2,
      kind: 'wrong',
      shows: '3 [ 5, <1 empty item>, 1 ]\n',
      why: '`delete` empties the place and leaves the hole. The length is still 3, and nothing moved up.',
      fix: prog`
const xs = [5, 7, 1];
xs.splice(1, 1);
console.log(xs.length, xs);
`,
      out: '2 [ 5, 1 ]\n',
    },
    'one-more': {
      code: prog`
let length = 0;
let capacity = 1;
let copied = 0;
for (let x = 0; x < 100; x++) {
  if (length === capacity) {
    copied += length;
    capacity += 1;
  }
  length++;
}
console.log("copied", copied);
`,
      line: 7,
      kind: 'wrong',
      shows: 'copied 4950\n',
      why: 'The list is full again after every single item, so every new item moves all the others.',
      fix: prog`
let length = 0;
let capacity = 1;
let copied = 0;
for (let x = 0; x < 100; x++) {
  if (length === capacity) {
    copied += length;
    capacity *= 2;
  }
  length++;
}
console.log("copied", copied);
`,
      out: 'copied 127\n',
    },
  },
  arrange: {
    swap: {
      before: 'const a = [3, 1, 4, 1, 5];\nconst last = a.length - 1;',
      lines: ['const keep = a[{{0|1}}];', 'a[0] = a[{{last|1}}];', 'a[last] = {{keep|a[0]}};'],
      after: 'console.log(a[0]);\nconsole.log(a[last]);',
      out: '5\n3\n',
    },
    steps: {
      before: 'const a = [5, 9, 2, 8];',
      lines: ['for (let i = 0; i < {{a.length - 1|a.length}}; i++) {', '  const step = a[{{i + 1|i}}] - a[i];', '  console.log(step);', '}'],
      out: '4\n-7\n6\n',
    },
    pile: { lines: ['const xs = [];', 'xs.push(4);', 'xs.push(8);', 'xs.{{pop()|shift()}};', 'xs.push(6);', 'console.log(xs);'], out: '[ 4, 6 ]\n' },
    rule: {
      before: 'let length = 0;\nlet capacity = 1;\nfor (let x = 0; x < 5; x++) {',
      lines: ['  if (length {{===|<}} capacity) {', '    capacity = capacity {{* 2|+ 2}};', '  }', '  length++;', '}', 'console.log(capacity);'],
      out: '8\n',
    },
  },
  makes: {
    backwards: { idiom: '`xs.toReversed()` gives a new list the other way round. `reverse()` changes xs itself.', starter: 'const xs = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\n// your code here\n' },
    lookup: { idiom: '`xs[i] ?? "none"` is short: `??` steps in when the answer is undefined.', starter: 'const [i, ...xs] = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\n// your code here\n' },
    undo: { idiom: '`pop()` on an empty list does nothing, so many leave the test out.', starter: 'const xs = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\n// your code here\n' },
    room: { idiom: 'The engine does this for you. A program can’t even see the capacity.', starter: 'const n = Number(require("fs").readFileSync(0, "utf8"));\n\n// your code here\n' },
  },
  questions: {
    'ar-fix-second': { code: 'const a = [3, 1, 4];\nconst b = a;\nb[0] = 99;\nconsole.log(a[0]);', explain: '`b = a` made a second name, not a second row. For a copy, write `[...a]`.' },
    'ar-bnd-three': { answer: 2, miss: ['The last item is at position 2.', 'No error comes. The mistake shows up later, if at all.', '', 'The read is checked. You always get the same answer.'], explain: 'JavaScript says nothing and hands you undefined. Later it often turns into NaN.' },
    'ar-lst-add': { options: ['xs.append(40)', 'xs = xs.push(40)', 'xs.push(40)'], answer: 2, miss: ['An array has no append.', 'push hands back the new length, so xs would become a number.', ''], explain: '`push` changes the array itself.' },
  },
}
export default pack
