import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

/* Characters and strings in JavaScript. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-text-codes': prog`
const word = "{=word}";   // @start,read
console.log(word.codePointAt(0));   // @print
`,
    'pl-text-utf8': prog`
const s = "aéन🙂";   // @start,char
console.log(s.length);   // @count
`,
    'pl-text-escape': prog`
const s = "a\t\"b";   // @start,plain,pair
console.log(s);   // @print
`,
    'pl-text-join': prog`
const name = "Asha";   // @start
const score = 92;   // @number
const line = name + ": " + score;   // @convert,join
console.log(line);   // @print
`,
    'pl-text-change': prog`
const s = "cat";   // @start
const t = "b" + s.slice(1);   // @change
console.log(s, t);   // @print
`,
  },
  syntax: {
    bytes: [
      ['new TextEncoder()', 'a helper that writes UTF-8'],
      '.',
      ['encode(s)', 'the text नमस्ते as a row of bytes'],
      '.',
      ['length', 'how many there are: 18'],
    ],
    code: [
      ['"A"', 'a text of length 1'],
      '.',
      ['codePointAt', 'the code at a position'],
      '(',
      ['0', 'the first one: 65'],
      ')',
    ],
    length: [
      ['"नमस्ते"', 'a text'],
      '.',
      ['length', 'counts pieces of 2 bytes: 6'],
    ],
    escape: [
      '"',
      ['C:', 'ordinary characters'],
      ['\\\\', 'two typed, one kept: a backslash'],
      ['docs', 'ordinary again'],
      '"',
    ],
    template: [
      ['`', 'back quotes make a text with gaps'],
      ['${name}', 'replaced by what the variable holds'],
      ': ',
      ['${score}', 'numbers work too'],
      '`',
    ],
    equal: [
      ['a', 'one text'],
      ' ',
      ['===', 'same letters?'],
      ' ',
      ['b', 'the other text'],
    ],
  },
  bridge: {
    characters: {
      code: '"A".codePointAt(0)\nString.fromCodePoint("A".codePointAt(0) + 1)',
      rows: {
        type: { none: true, instead: 'No type of its own: a text of length 1.' },
        quote: { code: '"A"', look: '"A"', note: 'Single and double quotes mean the same.' },
        code: { code: '"A".codePointAt(0)', look: 'codePointAt' },
        next: { code: 'String.fromCodePoint("A".codePointAt(0) + 1)', look: 'fromCodePoint' },
      },
    },
    lengths: {
      code: 's.length',
      rows: {
        length: { code: 's.length', look: 's.length', means: 'units', note: 'Counts pieces of 2 bytes.' },
        chars: { code: '[...s].length', look: '[...s]' },
        bytes: { code: 'new TextEncoder().encode(s).length', look: 'TextEncoder' },
      },
    },
    literals: {
      code: '"say \\"hi\\""\n"C:\\\\docs"\nString.raw`C:\\docs`',
      rows: {
        quote: { code: '"say \\"hi\\""', look: '\\"' },
        back: { code: '"C:\\\\docs"', look: '\\\\' },
        raw: { code: 'String.raw`C:\\docs`', look: 'String.raw' },
        many: { code: '`one\ntwo`', look: '`…`' },
      },
    },
    joining: {
      code: 'a + b\n"" + n',
      rows: {
        join: { code: 'a + b', look: 'a + b' },
        number: { code: '"" + n', look: '"" + n', note: '+ turns the number into text.' },
        template: { code: '`${name}: ${n}`', look: '`…`' },
      },
    },
    changing: {
      code: 'a === b\nconst t = "b" + s.slice(1);',
      rows: {
        same: { code: 'a === b', look: '===' },
        order: { code: 'a < b', look: '<' },
        change: { code: 'const t = "b" + s.slice(1);', look: '"b" + …', means: 'new', note: 'Makes a new text.' },
        upper: { code: 's.toUpperCase()', look: 'toUpperCase' },
      },
    },
  },
  labs: {
    'two-on': {
      code: prog`
console.log(String.fromCodePoint("A".codePointAt(0) + 2));
`,
      out: 'C\n',
    },
    namaste: {
      code: prog`
const s = "नमस्ते";
console.log(s.length);
`,
      out: '6\n',
      ask: { options: ['18', '4', '1', '6'], answer: 3, miss: ['That is how many bytes it takes. Your language counts characters here.', 'On screen you see fewer shapes. Some are made of two characters.', 'It is one word, but the question is its length.', ''], why: 'There are 6 characters: न, म, स, a joining sign, त and a vowel sign. On screen some of them melt together.' },
    },
    'count-escape': {
      code: prog`
const s = "a\tb";
console.log(s.length);
`,
      out: '3\n',
    },
    'one-two': {
      code: prog`
const a = "1";
const b = "2";
console.log(a + b);
`,
      out: '12\n',
    },
    zebra: {
      code: prog`
const a = "Zebra";
const b = "apple";
console.log(a < b);
`,
      out: 'true\n',
    },
  },
  breaks: {
    'next-letter': {
      code: prog`
console.log("A" + 1);
`,
      line: 1,
      kind: 'wrong',
      shows: 'A1\n',
      why: '+ joins text here, so you get A and 1 side by side. Go to the code, add, and come back.',
      fix: prog`
console.log(String.fromCodePoint("A".codePointAt(0) + 1));
`,
      out: 'B\n',
    },
    face: {
      code: prog`
const s = "🙂";
console.log(s.length);
`,
      line: 2,
      kind: 'wrong',
      shows: '2\n',
      why: 'length counts pieces of 2 bytes, and an emoji needs two. Spreading the text into a list splits it into characters.',
      fix: prog`
const s = "🙂";
console.log([...s].length);
`,
      out: '1\n',
    },
    path: {
      code: prog`
console.log("D:\notes");
`,
      line: 1,
      kind: 'wrong',
      shows: 'D:\notes\n',
      why: '\\n is a new line, even in the middle of a path. Type the backslash twice.',
      fix: prog`
console.log("D:\\notes");
`,
      out: 'D:\\notes\n',
    },
    total: {
      code: prog`
console.log("Total: " + 3 + 4);
`,
      line: 1,
      kind: 'wrong',
      shows: 'Total: 34\n',
      why: 'From left to right: text plus 3 is text, and then 4 is joined on. Put the sum in brackets.',
      fix: prog`
console.log("Total: " + (3 + 4));
`,
      out: 'Total: 7\n',
    },
    classic: {
      code: prog`
let s = "cat";
s[0] = "b";
console.log(s);
`,
      line: 2,
      kind: 'wrong',
      shows: 'cat\n',
      why: 'A JavaScript text never changes, and the attempt is quietly ignored. Make a new one.',
      fix: prog`
let s = "cat";
s = "b" + s.slice(1);
console.log(s);
`,
      out: 'bat\n',
    },
  },
  arrange: {
    'three-on': {
      lines: [
        'let code = "a".codePointAt(0);',
        'code = code + {{3|2|4}};',
        'console.log(String.fromCodePoint(code));',
      ],
      out: 'd\n',
    },
    build: {
      before: 'let line = "Asha";',
      lines: [
        'line += {{": "|" : "|":"}};',
        'line += "92";',
        'console.log(line);',
      ],
      out: 'Asha: 92\n',
    },
  },
  makes: {
    twice: {
      starter: prog`
// This part reads d.
const d = require("fs").readFileSync(0, "utf8").trim();

console.log(d.charCodeAt(0) * 2);
`,
      idiom: '`Number(d)` reads one digit or a whole number, just the same.',
    },
    room: {
      starter: prog`
// This part reads s.
const s = require("fs").readFileSync(0, "utf8").trim();

const left = 20;
console.log(s, left);
`,
      idiom: 'In Node you also see `Buffer.byteLength(s)`. `TextEncoder` works in browsers too.',
    },
    quoted: {
      starter: prog`
// This part reads name.
const name = require("fs").readFileSync(0, "utf8").trim();

console.log(name);
`,
      idiom: 'For paths, `path.join` puts the right sign between the pieces.',
    },
    report: {
      starter: prog`
// This part reads name, right and total.
const [name, right, total] = require("fs").readFileSync(0, "utf8").trim().split(" ");

console.log(${BT}${'$'}{name}${BT});
`,
      idiom: 'A text in backticks with `${}`, just like this.',
    },
    hat: {
      starter: prog`
// This part reads s.
const s = require("fs").readFileSync(0, "utf8").trim();

console.log(s);
`,
      idiom: '`s.replace("c", "h")` works for cat only. Slicing works for every text.',
    },
  },
  questions: {
    'pt-lit-count': { code: '"x\\ny\\\\"' },
  },
}
export default pack
